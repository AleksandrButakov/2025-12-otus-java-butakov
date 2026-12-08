let stompClient = null;

const chatLineElementId = "chatLine";
const roomIdElementId = "roomId";
const messageElementId = "message";
const sendBtnElementId = "send";
const specialRoomId = "1408";

const setConnected = (connected, isReadOnly = false) => {
    const connectBtn = document.getElementById("connect");
    const disconnectBtn = document.getElementById("disconnect");
    const messageInput = document.getElementById(messageElementId);
    const sendBtn = document.getElementById(sendBtnElementId);
    const roomIdInput = document.getElementById(roomIdElementId);

    connectBtn.disabled = connected;
    disconnectBtn.disabled = !connected;
    roomIdInput.disabled = connected;

    messageInput.disabled = !connected || isReadOnly;
    sendBtn.disabled = !connected || isReadOnly;

    const chatLine = document.getElementById(chatLineElementId);
    chatLine.hidden = !connected;
    if (connected) {
        chatLine.innerHTML = "";
    }
}

const connect = () => {
    const roomId = document.getElementById(roomIdElementId).value.trim();
    if (!roomId) {
        return;
    }

    stompClient = Stomp.over(new SockJS('/gs-guide-websocket'));
    stompClient.connect({}, (frame) => {
        const isSpecialRoom = roomId === specialRoomId;
        setConnected(true, isSpecialRoom);

        const userName = frame.headers["user-name"];
        console.log(`Connected to roomId: ${roomId} frame:${frame}`);
        const topicName = `/topic/response.${roomId}`;
        const topicNameUser = `/user/${userName}${topicName}`;
        stompClient.subscribe(topicName, (message) => showMessage(JSON.parse(message.body).messageStr));
        stompClient.subscribe(topicNameUser, (message) => showMessage(JSON.parse(message.body).messageStr));
    });
}

const disconnect = () => {
    if (stompClient !== null) {
        stompClient.disconnect();
    }
    setConnected(false);
    console.log("Disconnected");
}

const sendMsg = () => {
    const roomId = document.getElementById(roomIdElementId).value.trim();
    if (roomId === specialRoomId) {
        return;
    }
    const messageInput = document.getElementById(messageElementId);
    stompClient.send(`/app/message.${roomId}`, {}, JSON.stringify({'messageStr': messageInput.value}));
    messageInput.value = "";
}

const showMessage = (message) => {
    const chatLine = document.getElementById(chatLineElementId);
    let newRow = chatLine.insertRow(-1);
    let newCell = newRow.insertCell(0);
    let newText = document.createTextNode(message);
    newCell.appendChild(newText);
}
