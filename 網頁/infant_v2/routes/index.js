var express = require('express');
var router = express.Router();
var models  = require('../models');

router.get('/', function(req, res, next) {
	res.render('index', {'user':req.decoded});
});

module.exports = router;
