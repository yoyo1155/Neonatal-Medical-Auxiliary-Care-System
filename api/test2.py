import json
from flask import Flask,jsonify, request
import numpy as np
from keras.models import load_model
import tensorflow as tf
import cv2
import os
from templates.model import predict
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '2'

app = Flask(__name__)
    

@app.route('/predict', methods=['POST'])
def predict():
    data= request.get_data()
    data = json.loads(data)
    pic = data['pic']
    id = data['id']
    load_model = tf.keras.models.load_model('C:/Users/user/anacond3/ppyy/templates/model.h5')
    #predict(pic)
    # 载入图片，并处理
    img = cv2.imread(pic)
    img = cv2.resize(img, (227, 227))
    img_RGB = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
    img_nor = img_RGB / 255
    img_nor = np.expand_dims(img_nor, axis=0)
    # 预测
    #assert np.allclose(load_model.predict(img_nor),load_model(img_nor))
    z=np.argmax(load_model.predict(img_nor))
    if z==1:
        data={"id":id,"resultid":2}
    else:
        data={"id":id,"resultid":1}

    return jsonify(data)

if __name__ == '__main__':
    app.run(debug=True)