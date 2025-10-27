var video_instructivo_callback = null

function prepareDivisionVideo(callBack){
    video_instructivo_callback = callBack

    var canv1 = document.getElementById('video-instructivo-canv1')
    canv1.width = document.body.offsetWidth
    canv1.height = document.body.offsetHeight
    var canv2 = document.getElementById('video-instructivo-canv2')
    canv2.width = document.body.offsetWidth
    canv2.height = document.body.offsetHeight

    var ctx1 = canv1.getContext('2d')
    var ctx2 = canv2.getContext('2d')
    
    ctx1.beginPath()
    ctx1.moveTo(0,0)
    ctx1.lineTo(canv1.width+2,0)
    ctx1.lineTo(0,canv1.height+2)
    ctx1.fillStyle = '#000000'
    ctx1.fill()

    ctx2.beginPath()
    ctx2.moveTo(canv2.width,-2)
    ctx2.lineTo(canv2.width,canv2.height+2)
    ctx2.lineTo(-2,canv2.height)
    ctx2.fillStyle = '#000000'
    ctx2.fill()

    iframe_video_instructivo = document.getElementById('video-instructivo-iframe');

    player_instructivo = new Vimeo.Player(iframe_video_instructivo);
    player_instructivo.ready().then(function() {
        player_instructivo.play();

        player_instructivo.on('ended', finalizarVideoInstructivo);
    });
}

function finalizarVideoInstructivo(){
    document.getElementById('video-instructivo-division').className = "video-instructivo-division-on"
    
    animacion_player_instructivo = setTimeout(function(){
        clearTimeout(animacion_player_instructivo)
        animacion_player_instructivo = null

        player_instructivo.destroy();
        document.getElementById('video-instructivo-canv1').className = 'video-instructivo-canv1-off'
        document.getElementById('video-instructivo-canv2').className = 'video-instructivo-canv2-off'
        document.getElementById('video-instructivo').className = 'video-instructivo-off'

        animacion_player_instructivo = setTimeout(function(){
            clearTimeout(animacion_player_instructivo)
            animacion_player_instructivo = null

            document.getElementById('video-instructivo').className = 'video-instructivo-offf'
        },1000)

        video_instructivo_callback()
    },250)
}

var iframe_video_instructivo = null
var player_instructivo = null

var animacion_player_instructivo = null
