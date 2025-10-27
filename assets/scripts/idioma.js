var g = 0

function configureLanguage(){
    chat_data[0].mensaje = _label1_.traduccion[g]
    chat_data[1].mensaje = _label2_.traduccion[g]
    chat_data[2].mensaje = _label3_.traduccion[g]
    //3 audio
    //4 botones
    botones_tibot[0].nombre = _label_btn1_[g]
    botones_tibot[1].nombre = _label_btn2_[g]
    botones_tibot[2].nombre = _label_btn3_[g]
    //5 imagen
    //6 audio
    chat_data[7].mensaje = _label6_.traduccion[g]
    //8 bloques
    chat_data[8].mensaje[0].text = _label7_1_[g]
    chat_data[8].mensaje[1].text = _label7_2_[g]
    chat_data[8].mensaje[2].text = _label7_3_[g]
    chat_data[8].mensaje[3].text = _label7_4_[g]
    chat_data[8].mensaje[4].text = _label7_5_[g]

    chat_data[9].mensaje = _label8_.traduccion[g]
    //10 imagen
    //11 audio
    chat_data[12].mensaje = _label10_.traduccion[g]
    
    getE('mensaje-txt').setAttribute('placeholder',_label_escribe_aqui_[g])
    getE('mensaje-status').innerHTML = _label_escribiendo_[g]
}

function selectIdioma(grupo,sel){
    var cont = grupo.parentNode
    var grupos = cont.getElementsByClassName('idioma-check-group')
    for(var i = 0;i<grupos.length;i++){
        grupos[i].className = 'idioma-check-group'
    }

    grupos[sel-1].className = 'idioma-check-group idioma-check-group-active'
    g = (sel-1)

    updateLabels()
}

function acceptIdioma(){
    configureLanguage()
    getE('idioma').className = 'idioma-off'
    
    prepareDivisionVideo(function(){
        getE('sonido-btn').setAttribute('onclick','toggleAudioBackground()')
        //toggleAudioBackground()

        if(window.innerWidth < 530) {
            off_height = 640
            window.top.postMessage({ 'completado': false, 'alto': off_height}, '*');
            document.body.style.height = off_height+'px'
            document.documentElement.style.height = off_height+'px'
        }

        startChat()
    })
}

function updateLabels(){
    getE('idioma-label').innerHTML = _label0_[g]
    getE('idioma-button').innerHTML = _label_boton_[g]
    getE('sonido-btn').getElementsByTagName('span')[0].innerHTML = _label_sonido1_[g]
    getE('sonido-btn').getElementsByTagName('span')[1].innerHTML = _label_sonido2_[g]
    getE('nexttema-btn').getElementsByTagName('span')[0].innerHTML = _label_continue_[g]

    getE('video-instructivo-cc').className = 'video-instructivo-cc-'+g
    getE('video-instructivo-cc').innerHTML = _label_cc_[g]
}
updateLabels()


//////////////////////////////////////

var global_cc = null

function setSubtitulos(audi,lab_dat){
    //encontrar id
    var label_data = null
    if(lab_dat==null||lab_dat==undefined){
        label_data = mensaje_data.idiom_audio
    }else{
        label_data = chat_data[lab_dat].idiom_audio
    }
    
    if(label_data.cc!=null){
        global_cc = label_data.cc[g]
        if(global_cc!=null){
            setTimeline(audi)
        }
    }
}

var animacion_timeline = null
function setTimeline(audi){
    getE('cc_txt').className = 'cc_txt_on'

    animacion_timeline = setInterval(function(){
        var current = audi.currentTime
        var txt_current = "..."
        for(var a = 0;a<global_cc.length;a++){
            if(
                current>=global_cc[a].ini&&
                current<=global_cc[a].fin
            ){
                txt_current = global_cc[a].txt
            }
        }
        getE('cc_txt').innerHTML = txt_current
    },10)
}

function unsetSubtitulos(){
    clearInterval(animacion_timeline)
    animacion_timeline = null
    getE('cc_txt').className = 'cc_txt_off'
}