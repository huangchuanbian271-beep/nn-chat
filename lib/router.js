'use strict';
const lessonsHandler = require('./lessons-handler');
const util = require('./handler-util');

function route(req, res) {
  switch (req.url) {
    case '/lessons':
      lessonsHandler.handle(req, res);
      break;
    case '/lessons/delete':
      lessonsHandler.handleDelete(req, res);
      break;
    case '/changeTheme':
      util.handleChangeTheme(req, res);
      break;
    case '/style.css':
      util.handleStyleCssFile(req, res);
      break;
    case '/lesson-log.js':
      util.handleLessonLogJsFile(req, res);
      break;
    case '/logout':
      util.handleLogout(req, res);
      break;
    default:
      util.handleNotFound(req, res);
      break;
  }
}

module.exports = {
  route
};