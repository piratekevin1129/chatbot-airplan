var i = 0;
var j = 0;
var k = 0;

function getRand(minimum,maximum){
    var randomnumber = Math.floor(Math.random() * (maximum - minimum + 1)) + minimum;
    return randomnumber;
}

function loadImg(data){
    var img = new Image()
    img.onload = function(){
        img.onload = null
        img.onerror = null
        data.callBack(img)
    }
    img.onerror = function(){
        img.onload = null
        img.onerror = null
        data.callBack(null)
        console.log("error loading img: "+img.src)        
    }
    img.src = data.src
}

var current_message = 0//para ids de texto
var current_audio_id = 1//para ids unicos
var mensaje_data = null
var nombre_usuario = ""
var current_audio = null
var current_audio_anim = null
var loaded_audio = false
var loader_times = 0
var finalizado = false

function startChat(){
    setTibotMensaje(0)
}

function setTibotMensaje(m){
    if(m==7||m==9){
        //validar si ya vió todos los botones
        if(botones_tibot[0].visto&&botones_tibot[1].visto&&botones_tibot[2].visto){
            m = 12
            if(!finalizado){
                finalizado = true;
                enableNextTema()
                window.top.postMessage({ 'completado': true, 'alto': off_height}, '*');
            }
        }
    }
    disableChatUser()
    

    current_message = m
    mensaje_data = chat_data[m]
    if(mensaje_data.emisor=='tibot'){
        var bubble = document.createElement('div')
        bubble.className = 'tibot-bubble tibot-bubble-off'
        bubble.id = 'mensaje-'+current_audio_id

        var h = ''
        if(mensaje_data.photo){
            h+='<div class="tibot-bubble-photo"></div>'
        }else{
            h+='<div class="tibot-bubble-photo tibot-bubble-photo-off"></div>'
        }

        if(mensaje_data.type=='text'){
            h+='<div class="tibot-bubble-content" id="mensaje-content-'+current_audio_id+'">'
                h+='<div>...</div>'
        }else if(mensaje_data.type=='audio'){
            h+='<div class="tibot-bubble-content" id="mensaje-content-'+current_audio_id+'">'
                h+='<div>...</div>'
                h+='<section class="tibot-bubble-audio-off">'
                    h+='<div>'
                        h+='<button id="audio-btn-'+current_audio_id+'" onclick="toggleAudioTibot('+current_audio_id+',this,'+current_message+')" status="paused" class="tibot-bubble-audio-btn tibot-bubble-audio-btn-paused"></button>'
                        h+='<audio ontimeupdate="playingAudioTibot('+current_audio_id+',this)" id="audio-'+current_audio_id+'">'
                            h+='<source id="audio-src-'+current_audio_id+'" src="" type="audio/mpeg" />'
                        h+='</audio>'
                        h+='<div class="tibot-bubble-audio-ondas" onclick="clickAudioTibot('+current_audio_id+', event, this)">'
                            h+='<div id="audio-rastro-'+current_audio_id+'" class="tibot-bubble-audio-rastro"></div>'
                            h+='<div id="audio-ondas-'+current_audio_id+'" class="tibot-bubble-audio-lineas"></div>'
                            h+='<div id="audio-timeline-'+current_audio_id+'" class="tibot-bubble-audio-timeline"></div>'
                        h+='</div>'
                    h+='</div>'
                h+='</section>'
        }else if(mensaje_data.type=='botones'){
            h+='<div class="tibot-bubble-content2" id="mensaje-content-'+current_audio_id+'">'
                h+='<div>...</div>'
                h+='<article class="tibot-bubble-botones-off">'
                    for(i = 0;i<mensaje_data.botones.length;i++){
                        if(!mensaje_data.botones[i].visto){
                            h+='<button onclick="clickBotonTibot(this,'+current_audio_id+','+i+','+mensaje_data.botones[i].destino+')" onmouseenter="overBotonTibot()" class="tibot-bubble-boton tibot-bubble-boton-novisto">'+mensaje_data.botones[i].nombre+'<span></span></button>'
                        }else{
                            h+='<button class="tibot-bubble-boton tibot-bubble-boton-visto">'+mensaje_data.botones[i].nombre+'<span></span></button>'
                        }
                    }
                h+='</article>'
        }else if(mensaje_data.type=='bloques'){
            h+='<div class="tibot-bubble-content" id="mensaje-content-'+current_audio_id+'">'
                h+='<div>...</div>'
        }else if(mensaje_data.type=='imagen'){
            h+='<div class="tibot-bubble-content" id="mensaje-content-'+current_audio_id+'">'
                h+='<div>...</div>'
                h+='<figure class="tibot-bubble-imagen-off">'
                    h+='<img id="imagen-'+current_audio_id+'" src="" />'
                h+='</figure>'
        }

        h+='</div>'
        bubble.innerHTML = h
        
        getE('chat-content').appendChild(bubble)
        loadTibotMensaje()
    }
}

function setUserMensaje(txt, callBack){
    var bubble = document.createElement('div')
    bubble.className = 'user-bubble user-bubble-off'
    //bubble.id = 'message-'+current_mensaje
    //current_mensaje++

    var current_date2 = new Date().toTimeString().split(" ")[0]
    var tiempo = String(current_date2).slice(0,-3)
    var h = ''
    h+='<div class="user-bubble-content">'
        h+='<div>'+txt+'<p>'+tiempo+'</p></div>'
    h+='</div>'
    h+='<div class="user-bubble-photo"></div>'

    bubble.innerHTML = h
    getE('chat-content').appendChild(bubble)

    $("#chat").animate({ scrollTop: getE('chat').scrollHeight }, 600);
    
    animacion_usuario = setTimeout(function(){
        clearTimeout(animacion_usuario)
        animacion_usuario = null

        bubble.className = 'user-bubble user-bubble-on'
        audio_mensaje.currentTime = 0
        audio_mensaje.play()

        if(callBack!=null){
            callBack()
        }
    },200)
}

var animacion_escribiendo = null
var animacion_digitando = null
var animacion_usuario = null
var animacion_mensaje_i = 0
var animacion_mensaje_j = 0
var animacion_cargando_i = 0
var enabled_mensaje_txt = false

function loadTibotMensaje(){
    loaded_audio = false
    loader_times = 0

    var div_content = getE('mensaje-content-'+current_audio_id).getElementsByTagName('div')[0]
    animacion_cargando_i = 0
    animacion_escribiendo = setInterval(function(){
        if(animacion_cargando_i==0){
            div_content.innerHTML = _label_escribiendo_[g]
            getE('mensaje-'+current_audio_id).className = 'tibot-bubble tibot-bubble-on'
        }else if(animacion_cargando_i==1||animacion_cargando_i==4){
            div_content.innerHTML = _label_escribiendo_[g]+'.'
        }else if(animacion_cargando_i==2||animacion_cargando_i==5){
            div_content.innerHTML = _label_escribiendo_[g]+'..'
        }else if(animacion_cargando_i==3||animacion_cargando_i==6){
            div_content.innerHTML = _label_escribiendo_[g]+'...'
        }

        animacion_cargando_i++
        if(animacion_cargando_i>6){
            animacion_cargando_i = 0
            loader_times++

            if(loaded_audio){
                clearInterval(animacion_escribiendo)
                animacion_escribiendo = null

                //quitamos el "cargador" porque ya cargó el audio y ya dió una vuelta
                //significa que el audio cargó rápido
                console.log("ya cargó el audio, prosigamos")

                //if(mensaje_data.type=='text'){
                    putTibotMensaje()
                //}
            }
        }
    },100)

    $("#chat").animate({ scrollTop: getE('chat').scrollHeight }, 600);

    if(mensaje_data.audio!=null){
        loadTrack({src: 'assets/audios/'+mensaje_data.audio, callBack: function(data) {
            if(mensaje_data.type=='text'){
                current_audio = data
            }else if(mensaje_data.type=='audio'){
                getE('audio-src-'+current_audio_id).src = data.src
                getE('audio-'+current_audio_id).load()
            }else if(mensaje_data.type=='botones'){
                current_audio = data
            }else if(mensaje_data.type=='bloques'){
                current_audio = data
            }else if(mensaje_data.type=='imagen'){
                current_audio = data
            }
    
            loaded_audio = true
            if(loader_times>0){
                //podemos quitar el "cargador" porque ya dió muchas vueltas
                //significa que el audio demoró en cargar
                console.log("ya cargó el audio pero vamos a esperar que el cargador de más vueltas")

                clearInterval(animacion_escribiendo)
                animacion_escribiendo = null
    
                putTibotMensaje()
            }
        }})
    }else{
        if(mensaje_data.img!=null){
            loadImg({src:'assets/images/robot/'+mensaje_data.img,callBack:function(data){
                if(mensaje_data.type=='imagen'){
                    getE('imagen-'+current_audio_id).src = data.src
                }

                loaded_audio = true
                if(loader_times>0){
                    //podemos quitar el "cargador" porque ya dió muchas vueltas
                    //significa que la imagen demoró en cargar
                    console.log("ya cargó la imagen pero vamos a esperar que el cargador de más vueltas")

                    clearInterval(animacion_escribiendo)
                    animacion_escribiendo = null
        
                    putTibotMensaje()
                }
            }})
        }else{
            loaded_audio = true
        }
    }
}

function putTibotMensaje(){
    var texto_formado = ""
    var palabras = []
    var bloques = []
    var bloque_1 = []
    var div_content = getE('mensaje-content-'+current_audio_id).getElementsByTagName('div')[0]

    if(mensaje_data.type=='text'){
        animacion_mensaje_i = 0
        palabras = String(mensaje_data.mensaje).split(" ")

        if(mensaje_data.audio!=null){
            current_audio.currentTime = 0
            current_audio.play()
            setSubtitulos(current_audio)

            //alert(current_audio.duration)
            if(mensaje_data.fixaudio==true || mensaje_data.fixaudio!=null || mensaje_data.fixaudio!=undefined){
                current_audio_anim = setTimeout(function(){
                    unsetSubtitulos()
                    clearTimeout(current_audio_anim)
                    current_audio_anim = null

                    current_audio.onended = null
                    current_audio = null

                    if(mensaje_data.enableres){
                        enableChatUser()
                    }
                    if(mensaje_data.autonext!=-1){
                        setTibotMensaje(mensaje_data.autonext)
                    }

                    console.log("termino audio fix")
                },(current_audio.duration * 1000))
            }else{
                current_audio.onended = function(){
                    unsetSubtitulos()
                    current_audio.onended = null
                    current_audio = null
    
                    if(mensaje_data.enableres){
                        enableChatUser()
                    }
                    if(mensaje_data.autonext!=-1){
                        setTibotMensaje(mensaje_data.autonext)
                    }
                }
            }
        }

        animacion_digitando = setInterval(function(){
            if(animacion_mensaje_i==palabras.length){
                clearInterval(animacion_digitando)
                animacion_digitando = null
    
                current_audio_id++

                if(mensaje_data.audio==null){
                    if(mensaje_data.enableres){
                        enableChatUser()
                    }
                    if(mensaje_data.autonext!=-1){
                        setTibotMensaje(mensaje_data.autonext)
                    }
                }
            }else{
                var texto = String(palabras[animacion_mensaje_i]).replace('__nombreusuario__',nombre_usuario)
                texto_formado+=String(texto+" ")

                getE('mensaje-content-'+current_audio_id).innerHTML = '<div>'+texto_formado+'</div>'

                $("#chat").animate({ scrollTop: getE('chat').scrollHeight }, 600);
                animacion_mensaje_i++
            }
        },200)
    }else if(mensaje_data.type=='audio'){
        //quitamos el div de escribiendo solo cuando es audio
        getE('mensaje-content-'+current_audio_id).removeChild(div_content)
        getE('mensaje-content-'+current_audio_id).getElementsByTagName('section')[0].className = 'tibot-bubble-audio-on'

        getE('audio-'+current_audio_id).currentTime = 0
        getE('audio-btn-'+current_audio_id).className = 'tibot-bubble-audio-btn tibot-bubble-audio-btn-playing'
        getE('audio-btn-'+current_audio_id).setAttribute('status','playing')
        getE('audio-'+current_audio_id).play()

        //poner rayas
        var rect_rastro = getE('audio-ondas-'+current_audio_id).getBoundingClientRect()
        var ondas_llenas = 0
        while(ondas_llenas<rect_rastro.width){
            var div_onda = document.createElement('div')
            div_onda.className = 'tibot-bubble-audio-onda-'+getRand(1,5)
            div_onda.style.left = ondas_llenas+'px'
            getE('audio-ondas-'+current_audio_id).appendChild(div_onda)
            ondas_llenas+=5
        }

        setSubtitulos(getE('audio-'+current_audio_id))

        $("#chat").animate({ scrollTop: getE('chat').scrollHeight }, 600);

        getE('audio-'+current_audio_id).onended = function(){
            unsetSubtitulos()
            getE('audio-'+current_audio_id).onended = null
            endAudioTibot(current_audio_id)

            getE('audio-'+current_audio_id).setAttribute('onended','endAudioTibot('+current_audio_id+')')
            
            current_audio_id++
            console.log("termino audio")
            if(mensaje_data.enableres){
                enableChatUser()
            }

            if(mensaje_data.autonext!=-1){
                setTibotMensaje(mensaje_data.autonext)
            }
        }

    }else if(mensaje_data.type=='botones'){
        //quitamos el div de escribiendo solo cuando es botones
        getE('mensaje-content-'+current_audio_id).removeChild(div_content)
        getE('mensaje-content-'+current_audio_id).getElementsByTagName('article')[0].className = 'tibot-bubble-botones-on'

        $("#chat").animate({ scrollTop: getE('chat').scrollHeight }, 600);

        current_audio_id++

        if(mensaje_data.audio!=null){
            current_audio.currentTime = 0
            current_audio.play()
            setSubtitulos(current_audio)

            current_audio.onended = function(){
                unsetSubtitulos()
                current_audio.onended = null
                current_audio = null

                if(mensaje_data.enableres){
                    enableChatUser()
                }

                if(mensaje_data.autonext!=-1){
                    setTibotMensaje(mensaje_data.autonext)
                }
            }
        }else{
            if(mensaje_data.enableres){
                enableChatUser()
            }

            if(mensaje_data.autonext!=-1){
                setTibotMensaje(mensaje_data.autonext)
            }
        }
    }else if(mensaje_data.type=='bloques'){
        animacion_mensaje_i = 0
        animacion_mensaje_j = 0
        bloque_1 = mensaje_data.mensaje[animacion_mensaje_j]
        palabras = String(bloque_1.text).split(" ")
        texto_formado = ""

        var div_content_p = document.createElement('p')
        div_content_p.id = 'tibot-bubble-content-p-'+current_audio_id+'-'+animacion_mensaje_j
        div_content_p.className = bloque_1.class

        //se limpia el div y se agrega el p
        div_content.innerHTML = ''
        div_content.appendChild(div_content_p)
        
        if(mensaje_data.audio!=null){
            current_audio.currentTime = 0
            current_audio.play()
            setSubtitulos(current_audio)

            current_audio.onended = function(){
                unsetSubtitulos()
                current_audio.onended = null
                current_audio = null

                if(mensaje_data.enableres){
                    enableChatUser()
                }
                if(mensaje_data.autonext!=-1){
                    setTibotMensaje(mensaje_data.autonext)
                }
            }
        }

        animacion_digitando = setInterval(function(){
            if(animacion_mensaje_i==palabras.length){
                animacion_mensaje_i = 0
                animacion_mensaje_j++
                
                if(animacion_mensaje_j==mensaje_data.mensaje.length){
                    clearInterval(animacion_digitando)
                    animacion_digitando = null

                    current_audio_id++

                    if(mensaje_data.audio==null){
                        if(mensaje_data.enableres){
                            enableChatUser()
                        }
                        if(mensaje_data.autonext!=-1){
                            setTibotMensaje(mensaje_data.autonext)
                        }
                    }
                }else{
                    bloque_1 = mensaje_data.mensaje[animacion_mensaje_j]
                    palabras = String(bloque_1.text).split(" ")
                    texto_formado = ""

                    var div_content_p = document.createElement('p')
                    div_content_p.id = 'tibot-bubble-content-p-'+current_audio_id+'-'+animacion_mensaje_j
                    div_content_p.className = bloque_1.class

                    div_content.appendChild(div_content_p)
                }
            }else{
                var texto = palabras[animacion_mensaje_i]
                texto_formado+=String(texto+" ")
                getE('tibot-bubble-content-p-'+current_audio_id+'-'+animacion_mensaje_j).innerHTML = texto_formado

                $("#chat").animate({ scrollTop: getE('chat').scrollHeight }, 200);
                animacion_mensaje_i++
            }
        },200)
    }else if(mensaje_data.type=='imagen'){
        //quitamos el div de escribiendo solo cuando es botones
        getE('mensaje-content-'+current_audio_id).removeChild(div_content)
        getE('mensaje-content-'+current_audio_id).getElementsByTagName('figure')[0].className = 'tibot-bubble-imagen-on'

        $("#chat").animate({ scrollTop: getE('chat').scrollHeight }, 600);

        current_audio_id++

        if(mensaje_data.audio!=null){
            current_audio.currentTime = 0
            current_audio.play()
            setSubtitulos(current_audio)

            current_audio.onended = function(){
                unsetSubtitulos()
                current_audio.onended = null
                current_audio = null

                if(mensaje_data.enableres){
                    enableChatUser()
                }

                if(mensaje_data.autonext!=-1){
                    setTibotMensaje(mensaje_data.autonext)
                }
            }
        }else{
            if(mensaje_data.enableres){
                enableChatUser()
            }

            if(mensaje_data.autonext!=-1){
                setTibotMensaje(mensaje_data.autonext)
            }
        }
    }
    
    audio_mensaje.currentTime = 0
    audio_mensaje.play()
}

/*************AUDIO***********/

function playingAudioTibot(ind,aud){
    var porcentaje = (aud.currentTime*100)/aud.duration
    var percent = Math.floor(porcentaje*10)/10

    getE('audio-rastro-'+ind).style.width = percent+'%'
    getE('audio-timeline-'+ind).style.left = percent+'%'
    //console.log(percent)
}

function toggleAudioTibot(ind,btn,cm){
    var status = btn.getAttribute('status')
    if(status=='paused'){
        btn.className = 'tibot-bubble-audio-btn tibot-bubble-audio-btn-playing'
        btn.setAttribute('status','playing')
        getE('audio-'+ind).play()
    }else if(status=='playing'){
        btn.className = 'tibot-bubble-audio-btn tibot-bubble-audio-btn-paused'
        btn.setAttribute('status','paused')
        getE('audio-'+ind).pause()
    }else if(status=='ended'){
        btn.className = 'tibot-bubble-audio-btn tibot-bubble-audio-btn-playing'
        btn.setAttribute('status','playing')
        getE('audio-'+ind).play()
        setSubtitulos(getE('audio-'+ind),cm)
    }
}

function endAudioTibot(ind){
    console.log("termina audio 1")
    getE('audio-btn-'+ind).className = 'tibot-bubble-audio-btn tibot-bubble-audio-btn-ended'
    getE('audio-btn-'+ind).setAttribute('status','ended')
    getE('audio-'+ind).currentTime = 0

    unsetSubtitulos()
}

function clickAudioTibot(ind, event, bar){
    var bar_rect = bar.getBoundingClientRect()
    var posx = event.pageX-bar_rect.left


    var percent = (posx*100)/bar_rect.width
    var audio_percent = (percent*getE('audio-'+ind).duration)/100
    getE('audio-'+ind).currentTime = Math.floor(audio_percent*10)/10
    getE('audio-rastro-'+ind).style.width = percent+'%'
    getE('audio-timeline-'+ind).style.left = percent+'%'
}

/*************BOTONES***********/

function overBotonTibot(){
    audio_over.currentTime = 0
    audio_over.play()
}

function clickBotonTibot(btn,group_id,ind,destino){
    btn.className = 'tibot-bubble-boton tibot-bubble-boton-clicked'
    
    var botones_padre = getE('mensaje-content-'+group_id).getElementsByTagName('button')
    for(k = 0;k<botones_padre.length;k++){
        botones_padre[k].removeAttribute('onclick')
        botones_padre[k].removeAttribute('onmouseenter')
        var clase_boton = botones_padre[k].className
        if(clase_boton.indexOf('novisto')!=-1){
            botones_padre[k].className = 'tibot-bubble-boton tibot-bubble-boton-locked'
        }
    }

    botones_tibot[ind].visto = true
    setUserMensaje(botones_tibot[ind].nombre, function(){
        setTibotMensaje(destino)
    })
    
}

/**************USER*************/

function enableChatUser(){
    getE('mensaje-txt').disabled = false
    getE('mensaje-txt').focus()
    getE('mensaje-txt').removeAttribute('class')

    getE('send-btn').disabled = false
    getE('send-btn').removeAttribute('class')
}
function disableChatUser(){
    getE('mensaje-txt').disabled = true
    getE('mensaje-txt').blur()
    getE('mensaje-txt').setAttribute('class','mensaje-txt-disabled')

    getE('send-btn').disabled = true
    getE('send-btn').setAttribute('class','mensaje-btn-disabled')
}

function typingMensaje(event){
    getE('mensaje-status').className = 'mensaje-status-on'
    if(event.keyCode==13){
        cancelMensaje()
        sendMensaje()
    }
}
function cancelMensaje(){
    getE('mensaje-status').className = 'mensaje-status-off'
}

function sendMensaje(){
    if(current_message==0||current_message==1){
        //envia el nombre
        if(is_empty(getE('mensaje-txt').value)){
            setTibotMensaje(1)
        }else{
            nombre_usuario = getE('mensaje-txt').value
            getE('mensaje-txt').value = ''
            disableChatUser()

            setUserMensaje(nombre_usuario, function(){
                setTibotMensaje(2)
            })
        }
    }
}

function is_empty(txt){
    var trim_txt = String(txt).trim()
    if(trim_txt==""){
        return true
    }else{
        return false
    }
}
