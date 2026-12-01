'use strict';
var moment = require('moment');

module.exports = (sequelize, DataTypes) => {
	var Patient = sequelize.define('Patient', {
		id : {
			type: DataTypes.INTEGER,
			autoIncrement: true,
			primaryKey: true
		},
		ssid : {
			type: DataTypes.STRING,
			allowNull: false,
		},
		name : {
			type: DataTypes.STRING,
			allowNull: true,
		},
		age : {
			type: DataTypes.STRING,
			allowNull: true,
		},
		sex : {
			type: DataTypes.BOOLEAN,
			allowNull: false,
			defaultValue : true,
		},
		phone : {
			type: DataTypes.STRING(10),
			allowNull: true,
		},
		email : {
			type: DataTypes.STRING,
			allowNull: true,
		},
		address : {
			type: DataTypes.STRING,
			allowNull: true,
		},
		history : {
			type: DataTypes.STRING(500),
			allowNull: true,
		},
		note : {
			type: DataTypes.STRING(1000),
			allowNull: true,
		},
		disable : {
			type: DataTypes.BOOLEAN,
			allowNull: false,
			defaultValue : false,
		},
		createdAt: {
			type: DataTypes.DATE,
			get() {
				return moment(this.getDataValue('createdAt')).format('YYYY/MM/DD HH:mm:ss');
			}
		}
	}, {
		timestamps: true,
		freezeTableName: true
	});

	Patient.associate = function (models) {
		models.Patient.belongsTo( models.User );
		models.Patient.hasMany( models.MedicalRecord );
	};

	return Patient;
};