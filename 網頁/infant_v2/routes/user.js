var express = require('express');
var router = express.Router();
var models  = require('../models');
var fs = require('fs');
var formidable = require('formidable');
var sharp = require('sharp');

router.get('/profile', function(req, res, next) {
  models.User.findOne({ where: {acct: req.decoded.acct } }).then(user => {
    models.Department.findAll().then(allDepartment =>{
      models.Degree.findAll().then(allDegree =>{
        res.render('userProfile' , { 'user': user, 'allDepartment': allDepartment, 'allDegree':allDegree, 'message':''});
      });
    });
  });
});

router.get('/inputNewPW', function(req, res, next) {
  res.render('inputNewPW');
});

router.post('/changePW', function(req, res, next) {
  //console.log('req:'+ JSON.stringify(req.body));
  models.User.findOne({ where: {acct: req.decoded.acct } }).then(user => {
    if (!user) {
      res.render('changePW', { message: '查無使用者' });
    } else if (user) {
      user.pw = req.body.pw;
      user.save();
      req.session.webToken = null;
      req.session = null;
      // req.decoded = null;
      res.redirect("/");
    }
  });
});

router.post('/modify', function(req, res, next) {
  var form = formidable({ multiples: true , keepExtensions : true});
  form.parse(req, (err, fields, files) => {
    console.log('fields:'+ JSON.stringify(fields));
    console.log('decoded:'+ JSON.stringify(req.decoded));
    models.User.findOne({ where: {acct: req.decoded.acct } }).then(user => {
      if (user) {
        if(err){
          models.Department.findAll().then(allDepartment =>{
            models.Degree.findAll().then(allDegree =>{
              res.render('userProfile' , { 'user':req.decoded, 'allDepartment': allDepartment, 'allDegree':allDegree, 'message':'上傳資料有問題請檢查後再次上傳。'});
            });
          });
        }else{
          var webImgPath = '/images/uploadpic/headshot/';
          var folderpath = './public' + webImgPath;
          fs.access(folderpath, (err) => {
            if(err){
              fs.mkdirSync(folderpath, {recursive: true});
            }
            if((fields.pw != null)&&(fields.email != null)) {
              user.update(fields).then(newUser =>{
                if((newUser)&&(files.pic.size > 0)){
                  createHeadshot(files.pic, webImgPath, folderpath, newUser).then(result =>{
                    if(result){
                        models.Department.findAll().then(allDepartment =>{
                          models.Degree.findAll().then(allDegree =>{
                            res.render('userProfile' , { 'user': newUser, 'allDepartment': allDepartment, 'allDegree':allDegree, 'message':'更新成功'});
                          });
                        });
                      }else{
                        models.Department.findAll().then(allDepartment =>{
                          models.Degree.findAll().then(allDegree =>{
                            res.render('userProfile' , { 'user':req.decoded, 'allDepartment': allDepartment, 'allDegree':allDegree, 'message':'上傳資料有問題請檢查後再次上傳。'});
                          });
                        });
                      }
                  });
                }else if(newUser){
                  models.Department.findAll().then(allDepartment =>{
                    models.Degree.findAll().then(allDegree =>{
                      res.render('userProfile' , { 'user': newUser, 'allDepartment': allDepartment, 'allDegree':allDegree, 'message':'更新成功'});
                    });
                  });
                }else{
                  models.Department.findAll().then(allDepartment =>{
                    models.Degree.findAll().then(allDegree =>{
                      res.render('userProfile' , { 'user':req.decoded, 'allDepartment': allDepartment, 'allDegree':allDegree, 'message':'上傳資料有問題請檢查後再次上傳。'});
                    });
                  });
                }
              });
            }else{
              models.Department.findAll().then(allDepartment =>{
                models.Degree.findAll().then(allDegree =>{
                  res.render('userProfile' , { 'user':req.decoded, 'allDepartment': allDepartment, 'allDegree':allDegree, 'message':'找不到該帳號無法更新'});
                });
              });
            }
          });
        }
      }else{
        models.Department.findAll().then(allDepartment =>{
          models.Degree.findAll().then(allDegree =>{
            res.render('userProfile' , { 'user':req.decoded, 'allDepartment': allDepartment, 'allDegree':allDegree, 'message':'找不到該帳號無法更新'});
          });
        });
      }
    });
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
