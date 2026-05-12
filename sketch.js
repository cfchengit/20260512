let video;
let faceMesh;
let faces = [];

function setup() {
  // 產生全螢幕畫布
  createCanvas(windowWidth, windowHeight);
  
  // 擷取攝影機影像
  video = createCapture(VIDEO);
  video.hide(); // 隱藏原本的 HTML 影片元素
  
  // 初始化 ml5.js FaceMesh 模型 (最新 v1.0+ API)
  faceMesh = ml5.faceMesh(modelReady);
  
  // 設定影像的繪製模式為中心點
  imageMode(CENTER);
}

function modelReady() {
  console.log('FaceMesh 模型已載入！');
  // 開始持續偵測臉部特徵
  faceMesh.detectStart(video, gotFaces);
}

function gotFaces(results) {
  // 將辨識結果存入 faces 變數
  faces = results;
}

function draw() {
  // 設定背景顏色
  background('#e7c6ff');
  
  // 繪製上方文字（獨立於影像翻轉之外）
  push();
  fill(0); // 設定文字顏色為黑色
  textSize(32); // 設定文字大小
  textAlign(CENTER, TOP); // 設定對齊方式：水平置中、垂直靠上
  text('123456789陳OO文字', width / 2, height * 0.1); // 在畫布寬度一半、高度 10% 的位置顯示文字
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

    fill(255, 255, 0); // 設定為黃色
    noStroke();
    
    // 分別在左右耳垂座標「往下」畫出三個圓圈，營造耳環效果
    for (let i = 1; i <= 3; i++) {
      circle(lx, ly + i * 20, 15);
      circle(rx, ry + i * 20, 15);
    }
  }
}

function windowResized() {
  // 當視窗大小改變時，重新調整畫布大小以維持全螢幕
  resizeCanvas(windowWidth, windowHeight);
}
