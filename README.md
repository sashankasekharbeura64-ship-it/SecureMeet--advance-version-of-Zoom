# SecureMeet (starter prototype)

Needs Node 20.19+, Python 3.9+, MongoDB (local or Atlas), a Zoom Meeting SDK app.

## Run (three terminals)
1. face-service:
   python -m venv venv
   venv\Scripts\activate        (Mac/Linux: source venv/bin/activate)
   pip install -r requirements.txt
   python app.py                (first run downloads two face models)
2. backend: copy .env.example to .env, fill it in, then: npm install && npm run dev
3. frontend: npm install && npm run dev, then open http://localhost:5173

## Use
1. Host: register, then create a meeting using the number and passcode of a meeting
   from YOUR Zoom account. Turn on Zoom's waiting room.
2. Host starts that meeting in the normal Zoom app.
3. Send the SecureMeet invite link to the participant.
4. Participant: register, open the link, verify face.
5. Host: press Refresh, approve. Participant: press Join.

## Not included yet
Liveness detection (a photo can pass the face check, so the host must check people),
rate limiting, email verification, password reset, deleting face data, deployment
(camera needs HTTPS outside localhost).
