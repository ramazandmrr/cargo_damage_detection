import os
import uuid
from flask import Flask, render_template, request, redirect, url_for, session, send_from_directory
from werkzeug.utils import secure_filename
from pathlib import Path

app = Flask(__name__)

# Render.com ortam değişkeninden SECRET_KEY al
app.secret_key = os.environ.get('SECRET_KEY', 'kargo_hata_tespiti_secret_key_2024')

# Render'da disk kalıcı olmadığı için /tmp kullan
UPLOAD_FOLDER = Path('/tmp/uploads')
UPLOAD_FOLDER.mkdir(parents=True, exist_ok=True)
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'webp', 'bmp'}

app.config['UPLOAD_FOLDER'] = str(UPLOAD_FOLDER)
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max


def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


def run_model(image_path):
    """
    YOLOv8 modeli ile tahmin çalıştır.
    Tek sınıf modeli: herhangi bir tespit = hasarlı kutu.
    """
    model_path = Path('best.pt')

    if model_path.exists():
        try:
            from ultralytics import YOLO
            model = YOLO(str(model_path))
            results = model(image_path)

            detections = []
            for r in results:
                if r.boxes is not None:
                    for box in r.boxes:
                        conf = float(box.conf[0])
                        x1, y1, x2, y2 = [int(v) for v in box.xyxy[0]]
                        detections.append({
                            'label': 'Hasarlı Kutu',
                            'confidence': round(conf * 100, 1),
                            'bbox': [x1, y1, x2, y2]
                        })

            has_defect = len(detections) > 0
            return {
                'has_defect': has_defect,
                'detections': detections,
                'total_defects': len(detections),
                'status': 'error' if has_defect else 'ok',
                'demo': False
            }
        except Exception as e:
            return _demo_result(str(e))
    else:
        return _demo_result("Model dosyası bulunamadı (best.pt)")


def _demo_result(reason="Demo mod"):
    """Model yokken demo sonuç döner - tek sınıf."""
    import random
    has_defect = random.choice([True, False])
    detections = []
    if has_defect:
        count = random.randint(1, 3)
        for i in range(count):
            detections.append({
                'label': 'Hasarlı Kutu',
                'confidence': round(random.uniform(72, 97), 1),
                'bbox': [50 + i * 30, 50 + i * 20, 200 + i * 30, 200 + i * 20]
            })
    return {
        'has_defect': has_defect,
        'detections': detections,
        'total_defects': len(detections),
        'status': 'error' if has_defect else 'ok',
        'demo': True,
        'demo_reason': reason
    }


@app.route('/', methods=['GET'])
def index():
    return render_template('index.html')


@app.route('/upload', methods=['POST'])
def upload():
    if 'file' not in request.files:
        return redirect(url_for('index'))

    file = request.files['file']

    if file.filename == '':
        return redirect(url_for('index'))

    if file and allowed_file(file.filename):
        ext = file.filename.rsplit('.', 1)[1].lower()
        unique_name = f"{uuid.uuid4().hex}.{ext}"
        save_path = os.path.join(app.config['UPLOAD_FOLDER'], unique_name)
        file.save(save_path)

        result = run_model(save_path)
        result['image_name'] = unique_name

        session['result'] = result
        session['original_filename'] = secure_filename(file.filename)

        return redirect(url_for('result'))

    return redirect(url_for('index'))


@app.route('/result')
def result():
    result_data = session.get('result')
    original_filename = session.get('original_filename', 'görsel')

    if not result_data:
        return redirect(url_for('index'))

    return render_template('result.html', result=result_data, filename=original_filename)


@app.route('/uploads/<filename>')
def uploaded_file(filename):
    return send_from_directory(app.config['UPLOAD_FOLDER'], filename)


@app.route('/action/<action_type>')
def action(action_type):
    if action_type == 'return':
        return render_template('action.html', action='return',
                               title='İade Talebi Oluşturuldu',
                               message='İade talebiniz başarıyla alındı. En kısa sürede size ulaşacağız.',
                               icon='✓')
    elif action_type == 'contact':
        return render_template('action.html', action='contact',
                               title='Destek Talebi Oluşturuldu',
                               message='Müşteri hizmetlerimiz en kısa sürede sizinle iletişime geçecek.',
                               icon='✉')
    return redirect(url_for('index'))


# Render.com: PORT env var'ını dinle, debug=False
if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=False)
