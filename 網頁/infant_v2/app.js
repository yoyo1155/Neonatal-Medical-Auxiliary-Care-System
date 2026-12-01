var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var cookieSession = require('cookie-session');
var jwt = require('jsonwebtoken');
var models  = require('./models');
var logger = require('morgan');

var loginRouter = require('./routes/login');
var indexRouter = require('./routes/index');
var userRouter = require('./routes/user');
var patientRouter = require('./routes/patient');

var env = process.env.NODE_ENV || 'development';
var config = require(__dirname + '/config/config.json')[env];
var app = express();

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.use(logger('dev'));
app.use(express.json({limit:'50mb'}));//json限制修改最大
app.use(express.urlencoded({limit: '50mb', extended: false }));//修改上傳最大值
// app.use(cookieParser());
app.use(cookieSession({
  name: 'uSess',
  secret: config.secretKey,
  // Cookie Options
  maxAge: 2 * 60 * 60 * 1000,
  secure: false
}));
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', loginRouter);

//驗證使用者 且 將JWT安裝入session
app.post('/authenticate', function (req, res) {
  //console.log('req.body '+JSON.stringify(req.body));
  //console.log('companyId '+req.body.account);
  //console.log('userId '+req.body.userId);
  //console.log('password '+req.body.password);
  //console.log('userPW '+req.body.userPW);
  models.User.findOne({ where: {acct: req.body.acct } }).then(user => {
    if (!user) {
      res.render('login', { message: '登入錯誤： 找不到使用者' });
    } else if (user) {
      if (user.pw != req.body.pw) {
        res.render('login', { message: '登入錯誤： 密碼錯誤' });
      } else {
        var token = jwt.sign({acct: user.acct, pic: user.pic, id:user.id}, config.secretKey);
        req.session.webToken = token;
        res.redirect('/index');
      }
    }
  });
});

//JWT 驗證
app.use(function (req, res, next) {
 // console.log('req.session.webToken: '+req.session.webToken);
 var token = req.session.webToken;
 if (token) {
   jwt.verify(token, config.secretKey, function (err, decoded) {
     if (err) {
       res.redirect('/');
     } else {
       req.decoded = decoded;
       next();
     }
   });
 } else {
   res.redirect('/');
 }
});

app.use('/index', indexRouter);
app.use('/user', userRouter);
//app.use('/user', changePwRouter);
app.use('/patient', patientRouter);

// catch 404 and forward to error handler
app.use(function(req, res, next) {
  next(createError(404));
});

// error handler
app.use(function(err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.render('error');
});

module.exports = app;
