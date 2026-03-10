const video = document.getElementById("video");
const startBtn = document.getElementById("startBtn");
const canvas = document.getElementById("stripCanvas");
const ctx = canvas.getContext("2d");
const countdownEl = document.getElementById("countdown");
const downloadBtn = document.getElementById("downloadBtn");

let photos = [];

async function startCamera(){
  const stream = await navigator.mediaDevices.getUserMedia({video:true});
  video.srcObject = stream;
}

startCamera();

function flashEffect(){

  const flash = document.createElement("div");

  flash.style.position="fixed";
  flash.style.top=0;
  flash.style.left=0;
  flash.style.width="100%";
  flash.style.height="100%";
  flash.style.background="white";
  flash.style.opacity="0.8";
  flash.style.zIndex="999";

  document.body.appendChild(flash);

  setTimeout(()=>flash.remove(),150);

}

function capturePhoto(){

  flashEffect();

  const tempCanvas = document.createElement("canvas");
  tempCanvas.width = video.videoWidth;
  tempCanvas.height = video.videoHeight;

  const tempCtx = tempCanvas.getContext("2d");

  tempCtx.drawImage(video,0,0);

  return tempCanvas.toDataURL("image/png");

}

function countdown(seconds){

  return new Promise(resolve=>{

    let time = seconds;
    countdownEl.innerText = time;

    const timer = setInterval(()=>{

      time--;

      if(time<=0){

        clearInterval(timer);
        countdownEl.innerText="";
        resolve();

      }else{

        countdownEl.innerText=time;

      }

    },1000);

  });

}

async function startBooth(){

  photos=[];

  for(let i=0;i<3;i++){

    await countdown(3);
    photos.push(capturePhoto());

  }

  createStrip();

}

function drawCompass(cx,cy,r){

  ctx.strokeStyle="#e8e0cf";
  ctx.lineWidth=2;

  for(let i=0;i<16;i++){

    const angle = (Math.PI*2/16)*i;

    const x1 = cx + Math.cos(angle)*r*0.7;
    const y1 = cy + Math.sin(angle)*r*0.7;

    const x2 = cx + Math.cos(angle)*r;
    const y2 = cy + Math.sin(angle)*r;

    ctx.beginPath();
    ctx.moveTo(x1,y1);
    ctx.lineTo(x2,y2);
    ctx.stroke();

  }

}

function addGrain(){

  const imageData = ctx.getImageData(0,0,canvas.width,canvas.height);

  for(let i=0;i<imageData.data.length;i+=4){

    const noise = (Math.random()-0.5)*30;

    imageData.data[i]+=noise;
    imageData.data[i+1]+=noise;
    imageData.data[i+2]+=noise;

  }

  ctx.putImageData(imageData,0,0);

}

function createStrip(){

  const width=420;
  const height=1100;

  canvas.width=width;
  canvas.height=height;

  ctx.fillStyle="#243a5e";
  ctx.fillRect(0,0,width,height);

  drawCompass(width/2, height/2, 450);

  ctx.fillStyle="#f4efe4";
  ctx.fillRect(40,120,width-80,height-180);

  ctx.fillStyle="#243a5e";
  ctx.textAlign="center";

  ctx.font="36px Caveat";
  ctx.fillText("Wishbone",width/2,70);

  ctx.font="18px Playfair Display";
  ctx.fillText("WORLD TOUR",width/2,100);

  ctx.font="24px Caveat";
  ctx.fillText("Conan Gray",width/2,150);

  const photoWidth = width-100;
  const photoHeight = 240;

  photos.forEach((photo,i)=>{

    const img=new Image();
    img.src=photo;

    img.onload=()=>{

      ctx.drawImage(
        img,
        50,
        200+i*(photoHeight+30),
        photoWidth,
        photoHeight
      );

      ctx.strokeStyle="#e6dfcf";
      ctx.lineWidth=6;

      ctx.strokeRect(
        50,
        200+i*(photoHeight+30),
        photoWidth,
        photoHeight
      );

    };

  });

  setTimeout(()=>{

    addGrain();

    downloadBtn.href = canvas.toDataURL();

  },500);

}

startBtn.onclick=startBooth;