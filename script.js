const video = document.getElementById('video');
const roastDisplay = document.getElementById('roast-display');

// Your "backend" database of roasts
const roasts = {
    neutral: [
        "Is that all you've got? A face that could bore a sloth.",
        "Your face is so neutral, it's making my neural network yawn.",
        "That's a face that says, 'I'm not mad, just disappointed... in myself.'"
    ],
    happy: [
        "Are you smiling at your own reflection? How narcissistic.",
        "I'm glad one of us is happy. Now go away and spread that cheer somewhere else.",
        "That smile is so bright, it's a hazard to my delicate sensors. Dim it down."
    ],
    sad: [
        "Wipe that frown off your face. It's making the room look messy.",
        "Aww, did someone steal your last cookie? Get over it.",
        "I've seen happier-looking houseplants. What's your problem?"
    ],
    angry: [
        "That face is so red, I'm surprised you haven't spontaneously combusted.",
        "Did you lose to a potato in a staring contest? Calm down.",
        "You look like you're about to shout at a cloud. Find your happy place."
    ],
    disgusted: [
        "I'd be disgusted too if I had to look at that face all day.",
        "Did you just look in a real mirror? I get it.",
        "That's a strong look of disgust. You're probably looking at your own life choices."
    ],
    surprised: [
        "Didn't expect to see such a masterpiece? I'm surprised you're surprised.",
        "Are you surprised by how good I am at this? Don't be.",
        "Is this the first time you've ever seen a talking mirror? It won't be the last."
    ]
};

// This function will select a random roast for a given emotion
function getRandomRoast(emotion) {
    const roastList = roasts[emotion];
    if (roastList && roastList.length > 0) {
        const randomIndex = Math.floor(Math.random() * roastList.length);
        return roastList[randomIndex];
    }
    return "I'm speechless. Try again.";
}

// Load the models and start the video
Promise.all([
    faceapi.nets.tinyFaceDetector.loadFromUri('./models'),
    faceapi.nets.faceLandmark68Net.loadFromUri('./models'),
    faceapi.nets.faceExpressionNet.loadFromUri('./models')
]).then(startVideo);

function startVideo() {
    navigator.mediaDevices.getUserMedia({ video: true })
        .then(stream => {
            video.srcObject = stream;
        })
        .catch(err => {
            console.error('Error accessing webcam:', err);
            roastDisplay.innerText = "Error: Couldn't access your webcam.";
        });
}

video.addEventListener('play', () => {
    const canvas = faceapi.createCanvasFromMedia(video);
    document.querySelector('.mirror-box').append(canvas);
    const displaySize = { width: video.width, height: video.height };
    faceapi.matchDimensions(canvas, displaySize);

    setInterval(async () => {
        const detections = await faceapi.detectAllFaces(video, new faceapi.TinyFaceDetectorOptions())
            .withFaceLandmarks()
            .withFaceExpressions();
        
        if (detections && detections.length > 0) {
            const resizedDetections = faceapi.resizeResults(detections, displaySize);
            canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
            faceapi.draw.drawDetections(canvas, resizedDetections);

            const expressions = detections[0].expressions;
            const dominantEmotion = Object.keys(expressions).reduce((a, b) => expressions[a] > expressions[b] ? a : b);
            
            roastDisplay.innerText = getRandomRoast(dominantEmotion);
        } else {
            roastDisplay.innerText = "I can't see your face. Are you hiding from the truth?";
        }
    }, 1000); // Check for a new expression every 1 second
});