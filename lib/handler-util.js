'use strict';
const fs = require('node:fs');
const Cookies = require('cookies');
const pug = require('pug');
const { currentThemeKey } = require('../config');

const allowedThemes = ['light', 'dark'];

function getTheme(req, res) {
  const cookies = new Cookies(req, res);
  const theme = cookies.get(currentThemeKey);
  return allowedThemes.includes(theme) ? theme : 'light';
}

function handleChangeTheme(req, res) {
  const cookies = new Cookies(req, res);
  const currentTheme = getTheme(req, res);
  const nextTheme = currentTheme === 'light' ? 'dark' : 'light';
  cookies.set(currentThemeKey, nextTheme, { httpOnly: true, path: '/' });
  res.writeHead(303, {
    Location: '/lessons'
  });
  res.end();
}

function handleStyleCssFile(req, res) {
  res.writeHead(200, {
    'Content-Type': 'text/css'
  });
  const file = fs.readFileSync('./public/style.css');
  res.end(file);
}

function handleLessonLogJsFile(req, res) {
  res.writeHead(200, {
    'Content-Type': 'text/javascript'
  });
  const file = fs.readFileSync('./public/lesson-log.js');
  res.end(file);
}

function handleLogout(req, res) {
  res.writeHead(401, {
    'Content-Type': 'text/html; charset=utf-8'
  });
  res.end(pug.renderFile('./views/logout.pug'));
}

function handleNotFound(req, res) {
  res.writeHead(404, {
    'Content-Type': 'text/html; charset=utf-8'
  });
  res.end(pug.renderFile('./views/404.pug'));
}

function handleBadRequest(req, res) {
  res.writeHead(400, {
    'Content-Type': 'text/plain; charset=utf-8'
  });
  res.end('未対応のリクエストです');
}

module.exports = {
  getTheme,
  handleChangeTheme,
  handleStyleCssFile,
  handleLessonLogJsFile,
  handleLogout,
  handleNotFound,
  handleBadRequest
};