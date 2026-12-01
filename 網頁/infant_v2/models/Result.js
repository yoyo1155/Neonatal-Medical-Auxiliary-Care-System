'use strict';
module.exports = (sequelize, DataTypes) => {
	var Result = sequelize.define('Result', {
		id : {
			type: DataTypes.INTEGER,
			autoIncrement: true,
			primaryKey: true
		},
		name : {
			type: DataTypes.STRING(50),
			allowNull: false,//不允許為null
		}
	}, {
		timestamps: false,
		freezeTableName: true,
	});

	Result.associate = function (models) {
		models.Result.hasMany( models.MedicalRecord );
	};

	return Result;
};