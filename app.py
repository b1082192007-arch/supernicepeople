from flask import Flask, render_template, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
import random

app = Flask(__name__)
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///campusflow.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
db = SQLAlchemy(app)

# Models
class Task(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    credits = db.Column(db.Integer, default=1)
    deadline = db.Column(db.DateTime, nullable=False)
    status = db.Column(db.String(20), default='pending') # pending, completed

    @property
    def priority_score(self):
        # score = credits / (days_remaining + 0.1)
        delta = (self.deadline - datetime.now()).days
        days = max(delta, 0.1)
        return round(self.credits / days, 2)

class FocusSession(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    duration = db.Column(db.Integer) # in minutes
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)
    omen = db.Column(db.String(200))

# Routes
@app.route('/')
def index():
    return render_template('index.html')

@app.route('/tasks_page')
def tasks_page():
    return render_template('tasks.html')

@app.route('/pomodoro')
def pomodoro():
    return render_template('pomodoro.html')

@app.route('/api/tasks', methods=['GET'])
def get_tasks():
    tasks = Task.query.filter_by(status='pending').all()
    # Sort by priority score
    tasks_data = [
        {
            'id': t.id,
            'title': t.title,
            'credits': t.credits,
            'deadline': t.deadline.strftime('%Y-%m-%d'),
            'priority': t.priority_score
        } for t in tasks
    ]
    tasks_data.sort(key=lambda x: x['priority'], reverse=True)
    return jsonify(tasks_data)

@app.route('/api/tasks', methods=['POST'])
def add_task():
    data = request.json
    new_task = Task(
        title=data['title'],
        credits=int(data['credits']),
        deadline=datetime.strptime(data['deadline'], '%Y-%m-%d')
    )
    db.session.add(new_task)
    db.session.commit()
    return jsonify({'message': 'Task added successfully'})

@app.route('/api/tasks/<int:task_id>', methods=['DELETE'])
def delete_task(task_id):
    task = Task.query.get(task_id)
    if task:
        db.session.delete(task)
        db.session.commit()
    return jsonify({'message': 'Task deleted'})

@app.route('/api/fortune', methods=['GET'])
def get_fortune():
    fortunes = [
        "學無止境，今日必有所獲。",
        "星光不問趕路人，時光不負有心人。",
        "專注是開啟智慧之門的鑰匙。",
        "今日宜：深耕、細作；忌：浮躁、分心。",
        "你的努力，將在不久的未來開花結果。"
    ]
    return jsonify({'fortune': random.choice(fortunes)})

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(debug=True)
