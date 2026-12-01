var express = require('express');//Express 產生器會建立完整應用程式框架，其中含有眾多 JavaScript 檔案、Jade 範本，以及各種用途的子目錄。
var router = express.Router();  
var models  = require('../models');
var jwt = require('jsonwebtoken');//導入函式庫它是 JWT  的 NodeJS 的一种实现
var env = process.env.NODE_ENV || 'development';
var config = require('../config/config.json')[env];
var fs = require('fs');
var formidable = require('formidable');
var sharp = require('sharp');

router.get('/', function(req, res, next) {
  res.render('login', { title: 'Express' });
});

router.get('/logout', function(req, res, next) {
  req.session.webToken = null;
  req.session = null;
  // req.decoded = null;
  res.redirect("/");
});

router.get('/register', function(req, res, next) {
  models.Department.findAll().then(allDepartment =>{
    models.Degree.findAll().then(allDegree =>{
      res.render('register' , { 'allDepartment': allDepartment, 'allDegree':allDegree, 'message':''});
    });
  });
});

router.post('/addUser', function(req, res, next) {
  var form = formidable({ multiples: true , keepExtensions : true});
  form.parse(req, (err, fields, files) => {
    //console.log('fields:'+ JSON.stringify(fields));
    models.User.findOne({ where: {acct: fields.acct } }).then(user => {
      if (user) {
        models.Department.findAll().then(allDepartment =>{
          models.Degree.findAll().then(allDegree =>{
            res.render('register' , { 'allDepartment': allDepartment, 'allDegree':allDegree, 'message':'此帳號已經被使用'});
          });
        });
      }else{
        if(err){
          models.Department.findAll().then(allDepartment =>{
            models.Degree.findAll().then(allDegree =>{
              res.render('register' , { 'allDepartment': allDepartment, 'allDegree':allDegree, 'message':'上傳資料有問題請檢查後再次上傳。'});
            });
          });
        }else{
          var webImgPath = '/images/uploadpic/headshot/';
          var folderpath = './public' + webImgPath;
          fs.access(folderpath, (err) => {
            if(err){
              fs.mkdirSync(folderpath, {recursive: true});
            }
            if((fields.acct != null)&&(fields.pw != null)&&(fields.email != null)) {
              models.User.create(fields).then(newUser =>{
                if(newUser){
                  if(files.pic.size > 0){
                    createHeadshot(files.pic, webImgPath, folderpath, newUser).then(result =>{
                      if(result){
                        res.redirect("/");//註冊完回首頁
                      }else{
                        models.Department.findAll().then(allDepartment =>{
                          models.Degree.findAll().then(allDegree =>{
                            res.render('register' , { 'allDepartment': allDepartment, 'allDegree':allDegree, 'message':'上傳資料有問題請檢查後再次上傳。'});
                          });
                        });
                      }
                    });
                  }else{
                    res.redirect("/");//註冊完回首頁
                  }
                }else{
                  models.Department.findAll().then(allDepartment =>{
                    models.Degree.findAll().then(allDegree =>{
                      res.render('register' , { 'allDepartment': allDepartment, 'allDegree':allDegree, 'message':'上傳資料有問題請檢查後再次上傳。'});
                    });
                  });
                }
              });
            };
          });
        }
      }
    });
  });
});

router.get('/forgetPW', function(req, res, next) {
  res.render('forgetPW');
});

router.post('/checkInfo', function(req, res, next) {
  models.User.findOne({ where: {acct: req.body.acct, email: req.body.email} }).then(user => {
    if (!user) {
      res.render('forgetPW', { message: '資訊比對錯誤' });
    }else{
      var token = jwt.sign({acct: user.acct }, config.secretKey);
      req.session.webToken = token;
      res.redirect('/user/inputNewPW');
    }
  });
});

var createHeadshot = function(imgFile, webImgPath, folderpath, newUser){
  return new Promise(function(resolve, reject) {
    var timeLong = new Date().getTime();
    var normalImgFilePath = folderpath + timeLong + '_' + newUser.id + '.jpg';
    var normalWebImgFilePath = webImgPath + timeLong + '_' + newUser.id + '.jpg';
    if(imgFile.size == 0){
      resolve(null);
      return;
    }
    qualityImageFile(normalImgFilePath, imgFile.filepath).then(result => {
      resizeImageFile(normalImgFilePath, normalImgFilePath).then(result => {
        newUser.update({pic:normalWebImgFilePath}).then(updateUser =>{
          resolve(updateUser);
        });
      }).catch(function (error) {
        reject(null);
        console.error('resizeImageFile:' + error);
      });
    }).catch(function (error) {
      reject(null);
      console.error('qualityImageFile:' + error);
    });
  });
}

var saveImageFile = function(buff, outputImgPath){
  return new Promise(function(resolve, reject) {
    fs.open(outputImgPath, 'w', function(err, fd) {
      if (err) {
        console.log('開啟Image檔案失敗: '+ err);
        reject(false);
      }
          
      fs.write(fd, buff, 0, buff.length, null, function(err) {
        if (err) {
          console.log('寫入Image檔案失敗: '+ err);
          reject(false);
        }
        fs.close(fd, function() {
          console.log('寫入Image檔案成功');
          resolve(true);
        });
      });
    });
  });
}

var qualityImageFile = function(outputImgPath, inputImgPath){
  return new Promise(function(resolve, reject) {
    sharp(inputImgPath).jpeg({quality: 30 }).toBuffer().then(buff =>{
      saveImageFile(buff, outputImgPath).then(result => {
        resolve(result);
      }).catch(function (error) {
        reject(error);
      });
    })
  });
}

var resizeImageFile = function(outputImgPath, inputImgPath){
  return new Promise(function(resolve, reject) {
    sharp(inputImgPath).resize({ width: 120 }).toBuffer().then(buff => {
      saveImageFile(buff, outputImgPath).then(result => {
        resolve(result);
      }).catch(function (error) {
        reject(error);
      });
    });
  });
}

module.exports = router;
