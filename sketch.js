let video;
let faceMesh;
let handPose;
let faces = [];
let hands = [];
let earringImgs = [];
let currentEarringIndex = 0; // 預設顯示第一張

function preload() {
  // 預先載入所有耳環圖片 (對應 1~5 根手指)
  earringImgs = [
    loadImage('pic/acc/acc1_ring.png'),
    loadImage('pic/acc/acc2_pearl.png'),
    loadImage('pic/acc/acc3_tassel.png'),
    loadImage('pic/acc/acc4_jade.png'),
    loadImage('pic/acc/acc5_phoenix.png')
  ];
}

function setup() {
  // 產生全螢幕畫布
  createCanvas(windowWidth, windowHeight);
  
  // 擷取攝影機影像
  video = createCapture(VIDEO);
  video.hide(); // 隱藏原本的 HTML 影片元素
  
  // 初始化 ml5.js FaceMesh 與 HandPose 模型 (最新 v1.0+ API)
  faceMesh = ml5.faceMesh(faceModelReady);
  handPose = ml5.handPose(handModelReady);
  
  // 設定影像的繪製模式為中心點
  imageMode(CENTER);
}

function faceModelReady() {
  console.log('FaceMesh 模型已載入！');
  // 開始持續偵測臉部特徵
  faceMesh.detectStart(video, gotFaces);
}

function handModelReady() {
  console.log('HandPose 模型已載入！');
  // 開始持續偵測手部特徵
  handPose.detectStart(video, gotHands);
}

function gotFaces(results) {
  // 將辨識結果存入 faces 變數
  faces = results;
}

function gotHands(results) {
  // 將辨識結果存入 hands 變數
  hands = results;
}

function countFingers(hand) {
  let count = 0;
  let kp = hand.keypoints;
  let wrist = kp[0]; // 手腕座標
  
  // 放寬判斷條件（取消嚴格的乘數），改為直接判斷指尖是否比關節離手腕更遠
  // 大拇指 (Thumb) 恢復與第三關節(3)比較，避免永遠大於第二關節的距離而造成常駐 +1
  if (dist(kp[4].x, kp[4].y, wrist.x, wrist.y) > dist(kp[3].x, kp[3].y, wrist.x, wrist.y)) count++;
  // 食指 (Index)
  if (dist(kp[8].x, kp[8].y, wrist.x, wrist.y) > dist(kp[6].x, kp[6].y, wrist.x, wrist.y)) count++;
  // 中指 (Middle)
  if (dist(kp[12].x, kp[12].y, wrist.x, wrist.y) > dist(kp[10].x, kp[10].y, wrist.x, wrist.y)) count++;
  // 無名指 (Ring)
  if (dist(kp[16].x, kp[16].y, wrist.x, wrist.y) > dist(kp[14].x, kp[14].y, wrist.x, wrist.y)) count++;
  // 小拇指 (Pinky)
  if (dist(kp[20].x, kp[20].y, wrist.x, wrist.y) > dist(kp[18].x, kp[18].y, wrist.x, wrist.y)) count++;
  
  return count;
}

function draw() {
  let fingers = 0; // 提早宣告變數，方便稍後顯示在畫面上
  // 更新手勢狀態
  if (hands.length > 0) {
    fingers = countFingers(hands[0]);
    // 如果伸出的手指介於 1~5 之間，更新耳環索引 (陣列從 0 開始，所以要減 1)
    if (fingers >= 1 && fingers <= 5) {
      currentEarringIndex = fingers - 1;
    }
  }

  // 設定背景顏色
  background('#e7c6ff');
  
  // 繪製上方文字（獨立於影像翻轉之外）
  push();
  fill(0); // 設定文字顏色為黑色
  textSize(32); // 設定文字大小
  textAlign(CENTER, TOP); // 設定對齊方式：水平置中、垂直靠上
  text('123456789陳OO文字', width / 2, height * 0.1); // 在畫布寬度一半、高度 10% 的位置顯示文字
  
  // 加上除錯文字：顯示目前偵測到的手指數量，幫助你確認手勢判斷情況
  textSize(24);
  fill(100);
  text(`目前偵測到 ${fingers} 根手指`, width / 2, height * 0.15);
  pop();

  push();
  // 將座標系原點移動到畫布正中央
  translate(width / 2, height / 2);
  // 進行水平翻轉（左右顛倒）
  scale(-1, 1);
  // 顯示影像，座標為 (0,0)，寬高為畫布寬高的 50%
  image(video, 0, 0, width * 0.5, height * 0.5);
  
  // 呼叫繪製耳環的函式
  drawEarrings();
  
  pop();
}

function drawEarrings() {
  // 確保有辨識到臉部才進行繪製
  if (faces.length > 0) {
    let W = width * 0.5;
    let H = height * 0.5;
    // 避免影片尚未完全載入時尺寸為 0 導致錯誤
    let vw = video.width || 640;
    let vh = video.height || 480;

    // 取得第一個人的臉部特徵點陣列 (共 468 個點)
    let keypoints = faces[0].keypoints;
    
    // 點位 132 和 361 在 FaceMesh 中大約落在左右耳垂的邊緣位置
    let leftEar = keypoints[132];
    let rightEar = keypoints[361];

    // 將辨識到的座標對應到目前已經被縮放的影像畫布上
    // 因為影像繪製的中心在 (0, 0)，所以左上角的起點是 (-W/2, -H/2)
    let lx = (leftEar.x / vw) * W - W / 2;
    let ly = (leftEar.y / vh) * H - H / 2;
    
    let rx = (rightEar.x / vw) * W - W / 2;
    let ry = (rightEar.y / vh) * H - H / 2;

    // 計算兩耳之間的距離，作為動態比例的參考長度
    let faceW = Math.abs(rx - lx);
    let ew = faceW * 0.25; // 稍微調小耳環寬度比例，使其更精緻
    let eh = faceW * 0.4;  // 稍微調小耳環高度比例

    // 取消外擴偏移量，直接讓耳環中心對齊耳垂點 (lx, rx)，看起來會比較服貼
    image(earringImgs[currentEarringIndex], lx, ly + eh / 2, ew, eh);
    image(earringImgs[currentEarringIndex], rx, ry + eh / 2, ew, eh);
  }
}

function windowResized() {
  // 當視窗大小改變時，重新調整畫布大小以維持全螢幕
  resizeCanvas(windowWidth, windowHeight);
}
