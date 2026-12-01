'use strict';
module.exports = (sequelize, DataTypes) => {
	var MedicalRecord = sequelize.define('MedicalRecord', {
		id : {
			type: DataTypes.INTEGER,
			autoIncrement: true,
			primaryKey: true
		},
		rate : {
			type: DataTypes.STRING,
			allowNull: true,
		},
		pulse : {
			type: DataTypes.STRING,
			allowNull: true,
		},
		pressure : {
			type: DataTypes.STRING,
			allowNull: true,
		},
		oxygen : {
			type: DataTypes.STRING,
			allowNull: true,
		},
		pic : {
			type: DataTypes.STRING,
			allowNull: false,
		}
	}, {
		timestamps: true,
		freezeTableName: true
	});

	MedicalRecord.associate = function (models) {
		models.MedicalRecord.belongsTo( models.Patient );
		models.MedicalRecord.belongsTo( models.Result );
	};

	return MedicalRecord;
};