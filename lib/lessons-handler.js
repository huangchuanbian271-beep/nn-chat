'use strict';
const crypto = require('node:crypto');
const pug = require('pug');
const { PrismaClient } = require('@prisma/client');
const util = require('./handler-util');

const prisma = new PrismaClient();
const oneTimeTokenMap = new Map();

function createOneTimeToken(user) {
  const token = crypto.randomBytes(16).toString('hex');
  oneTimeTokenMap.set(token, user);
  return token;
}

function consumeOneTimeToken(token, user) {
  if (!token || !oneTimeTokenMap.has(token)) {
    return false;
  }
  const owner = oneTimeTokenMap.get(token);
  oneTimeTokenMap.delete(token);
  return owner === user;
}

async function handle(req, res) {
  switch (req.method) {
    case 'GET':
      await handleGet(req, res);
      break;
    case 'POST':
      await handlePost(req, res);
      break;
    default:
      util.handleBadRequest(req, res);
      break;
  }
}

async function handleGet(req, res) {
  const currentTheme = util.getTheme(req, res);
  const currentUser = req.user || 'guest';
  const oneTimeToken = createOneTimeToken(currentUser);
  const lessons = await prisma.lesson.findMany({
    orderBy: {
      id: 'desc'
    }
  });
  res.writeHead(200, {
    'Content-Type': 'text/html; charset=utf-8'
  });
  res.end(pug.renderFile('./views/lessons.pug', {
    lessons,
    user: currentUser,
    currentTheme,
    oneTimeToken
  }));
}

function handlePost(req, res) {
  let body = '';
  req.on('data', (chunk) => {
    body += chunk;
  }).on('end', async () => {
    const params = new URLSearchParams(body);
    const lessonDate = (params.get('lessonDate') || '').trim();
    const lessonName = (params.get('lessonName') || '').trim();
    const oneTimeToken = params.get('oneTimeToken');
    const currentUser = req.user || 'guest';

    if (!consumeOneTimeToken(oneTimeToken, currentUser)) {
      util.handleBadRequest(req, res);
      return;
    }

    if (!lessonDate || !lessonName) {
      res.writeHead(303, {
        Location: '/lessons'
      });
      res.end();
      return;
    }

    await prisma.lesson.create({
      data: {
        lessonDate,
        lessonName,
        createdBy: currentUser
      }
    });

    res.writeHead(303, {
      Location: '/lessons'
    });
    res.end();
  });
}

function handleDelete(req, res) {
  switch (req.method) {
    case 'POST': {
      let body = '';
      req.on('data', (chunk) => {
        body += chunk;
      }).on('end', async () => {
        const params = new URLSearchParams(body);
        const id = Number(params.get('id'));
        const oneTimeToken = params.get('oneTimeToken');
        const currentUser = req.user || 'guest';

        if (!consumeOneTimeToken(oneTimeToken, currentUser)) {
          util.handleBadRequest(req, res);
          return;
        }

        if (Number.isInteger(id) && id > 0) {
          const target = await prisma.lesson.findUnique({
            where: { id }
          });
          if (target && target.createdBy === currentUser) {
            await prisma.lesson.delete({
              where: { id }
            });
          }
        }

        res.writeHead(303, {
          Location: '/lessons'
        });
        res.end();
      });
      break;
    }
    default:
      util.handleBadRequest(req, res);
      break;
  }
}

module.exports = {
  handle,
  handleDelete
};