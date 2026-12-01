var express = require('express');
var router = express.Router();
var models  = require('../models');
var fs = require('fs');
var formidable = require('formidable');
var sharp = require('sharp');
var querystring = require('querystring');
var http = require('http');
var path = require('path');
var env = process.env.NODE_ENV || 'development';
var config = require(__dirname + '/../config/config.json')[env];

router.post('/deny', function(req, res, next) {
	if(req.body.MedicalRecordId != null){
		var patient = {
			id: req.body.PatientId,
			name: req.body.PatientName
		};
		models.MedicalRecord.findByPk(req.body.MedicalRecordId).then(medicalRecord => {
			if(medicalRecord){
				if(medicalRecord.ResultId == 1){
					medicalRecord.ResultId = 2;
				}else if(medicalRecord.ResultId == 2){
					medicalRecord.ResultId = 1;
				}
				medicalRecord.save();
				res.redirect('/patient/medicalRecord/'+req.body.PatientId);
			}else{
				res.render('medicalRecord' , {'user':req.decoded, 'patient':patient, 'message':'否決時發生問題請稍後在試。'});
			}
		});
	}
});

router.post('/saveMedRec', function(req, res, next) {
	var url = "http://127.0.0.1:5000/predict";
	var currentPath = process.cwd();
	//console.log('currentPath:'+ currentPath + path.sep + "public" + path.sep);//D:\NodeJS\infant
	var form = formidable({ multiples: true , keepExtensions : true});
	form.parse(req, (err, fields, files) => {
		var patient = {
			id: fields.PatientId,
			name: fields.PatientName
		};
		console.log('files:'+ JSON.stringify(files));
		console.log('fields:'+ JSON.stringify(fields));
		if(err){
			res.render('medicalRecord' , {'user':req.decoded, 'patient':patient, 'message':'上傳資料有問題請檢查後再次上傳。'});
		}else{
			if(files.pic.size > 0) {
				var webImgPath = '/images/uploadpic/infantLung/';
				var folderpath = './public' + webImgPath;
				var timeLong = new Date().getTime();
				var fileName = timeLong + '_' + fields.PatientId + '.jpg';
				var normalImgFilePath = folderpath + fileName;
				var normalWebImgFilePath = webImgPath + fileName;
				var realPicPath = currentPath + path.sep + "public" + path.sep + "images" + path.sep + "uploadpic" + path.sep + "infantLung" + path.sep + fileName;
				fs.access(folderpath, (err) => {
					if(err){
						fs.mkdirSync(folderpath, {recursive: true});
					}
					readImageFile(normalImgFilePath, files.pic.filepath).then(result => {
						fields.pic = normalWebImgFilePath;
						if(fields.MedicalRecordId){
							models.MedicalRecord.findByPk(fields.MedicalRecordId).then(medicalRecord => {
								medicalRecord.update(fields).then(newMedicalRecord =>{
									var medicalRecordData = {
										"id" : newMedicalRecord.id,
										"pic" : realPicPath
									};
									post(url, medicalRecordData, 15000).then(function(response){
										responseString = JSON.parse(response);
										newMedicalRecord.ResultId = responseString.resultid;
										newMedicalRecord.save().then(function() {
											console.log('newMedicalRecord:'+ JSON.stringify(newMedicalRecord));
											res.redirect('/patient/medicalRecord/'+fields.PatientId);
										});
									}).catch(function(err) {
										console.log('err:'+ err);
										res.render('medicalRecord' , {'user':req.decoded, 'patient':patient, 'message':'影像判讀失敗請稍後再嘗試。'});
									});
								});
							});
						}else{
							models.MedicalRecord.create(fields).then(medicalRecord =>{
								var medicalRecordData = {
									"id" : medicalRecord.id,
									"pic" : realPicPath
								};
								post(url, medicalRecordData, 15000).then(function(response){
									responseString = JSON.parse(response);
									medicalRecord.ResultId = responseString.resultid;
									medicalRecord.save().then(function() {
										console.log('medicalRecord:'+ JSON.stringify(medicalRecord));
										res.redirect('/patient/medicalRecord/'+fields.PatientId);
									});
								}).catch(function(err) {
									console.log('err:'+ err);
									res.render('medicalRecord' , {'user':req.decoded, 'patient':patient, 'message':'影像判讀失敗請稍後再嘗試。'});
								});
							});
						}
					}).catch(function (error) {
						console.error('readImageFile:' + error);
						res.render('medicalRecord' , {'user':req.decoded, 'patient':patient, 'message':'上傳資料有問題請檢查後再次上傳。'});
					});
				});
			}else{
				res.render('medicalRecord' , {'user':req.decoded, 'patient':patient, 'message':'上傳資料有問題請檢查後再次上傳。'});
			}
		}
	});
});

function post(url, sendData, tOut) {

	var bodyString = JSON.stringify(sendData);

	const options = {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			'Content-Length': bodyString.length
		},
		timeout: tOut, // in ms
	};

	return new Promise((resolve, reject) => {
		const req = http.request(url, options, (res) => {

			res.setEncoding('utf-8');
			var responseString = '';

			if (res.statusCode < 200 || res.statusCode > 299) {
				return reject(new Error(`HTTP status code ${res.statusCode}`));
			}

			res.on('data', function(data) {
	    	responseString += data;
	  	});
			res.on('end', () => {
				resolve(responseString);
			});
			req.on('error', (err) => {
				reject(err);
			});
		});

		req.write(bodyString);
		req.end();
	});
}

var readImageFile = function(outputImgPath, inputImgPath){
	return new Promise(function(resolve, reject) {
		sharp(inputImgPath).toBuffer().then(buff =>{
			saveImageFile(buff, outputImgPath).then(result => {
				resolve(result);
			}).catch(function (error) {
				reject(error);
			});
		})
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

router.get('/medicalRecord/:id', function(req, res, next) {
	models.Patient.findOne({ 
		where: {id: req.params.id } ,
		include: {
			all: true,
			nested: true,
			order: [
				['createdAt', 'ASC']
			]
		},
	}).then(patient => {
		console.log('patient:'+ JSON.stringify(patient));
		res.render('medicalRecord', {'user':req.decoded, 'patient':patient});
	});
});

router.post('/search', function(req, res, next) {
	if(req.body.search == null || req.body.search == ""){
		res.redirect('/patient/list?page=1');
	}else{
		models.Patient.findAll({
			where: {UserId: req.decoded.id ,id: req.body.search } ,
			include: {
				model: models.MedicalRecord,
				separate: true,
				order: [
					['createdAt', 'ASC']
				],
				include: {
					model: models.Result
				}
			}
		}).then(allPatient =>{
			res.render('patientList' , { 'user':req.decoded, 'allPatient':allPatient, 'nowPage':1, 'maxPage':1} );
		});
	}
});

router.get('/list', function(req, res, next) {
	var limitNum = 8;
	var nowPage = parseInt(req.query.page);
	models.Patient.count({where: {UserId: req.decoded.id}}).then(countPatient => {
		var maxPage = countPatient % limitNum == 0 ? countPatient/limitNum : parseInt(countPatient/limitNum) + 1;
		if((typeof req.query.page === 'undefined') || (parseInt(req.query.page) == 1) || (parseInt(req.query.page) <= 0) || (parseInt(req.query.page) > maxPage)){
			models.Patient.findAll({
				where: {UserId: req.decoded.id} ,
				include: {
					model: models.MedicalRecord,
					separate: true,
					order: [
						['createdAt', 'ASC']
					],
					include: {
						model: models.Result
					}
				},
				limit: limitNum
			}).then(allPatient =>{
				console.log('allPatient:'+ JSON.stringify(allPatient));
				res.render('patientList' , { 'user':req.decoded, 'allPatient':allPatient, 'nowPage':1, 'maxPage':maxPage} );
			});
		}else {
			var offsetNum = (nowPage-1) * limitNum;
			models.Patient.findAll({
				include: {
					model: models.MedicalRecord,
					separate: true,
					order: [
						['createdAt', 'ASC']
					],
					include: {
						model: models.Result
					}
				},
				offset: offsetNum, 
				limit: limitNum
			}).then(allPatient =>{
				console.log('allPatient:'+ JSON.stringify(allPatient));
				res.render('patientList' , { 'user':req.decoded, 'allPatient':allPatient, 'nowPage':nowPage, 'maxPage':maxPage} );
			});
		}
	});
});

router.get('/edit', function(req, res, next) {
	res.render('patientEdit', {'user':req.decoded});
});

router.get('/edit/:id', function(req, res, next) {
	models.Patient.findOne({ where: {id: req.params.id } }).then(patient => {
			res.render('patientEdit', {'user':req.decoded, 'patient':patient});
	});
});

router.post('/modify', function(req, res, next) {
	models.Patient.findOne({ where: {ssid: req.body.ssid } }).then(patient => {
		if (!patient) {
			models.Patient.create(req.body).then(patient =>{
				patient.UserId = req.decoded.id;
				patient.save();
				res.render('patientEdit', {'user':req.decoded, 'patient':patient, 'message':'新增成功'});
			});
		} else if (patient) {
			patient.update(req.body).then(newPatient =>{
				res.render('patientEdit', {'user':req.decoded, 'patient':newPatient, 'message':'更新成功'});
			});
		}
	});
});

module.exports = router;
