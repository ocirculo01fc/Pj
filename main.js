let server = null

// =====================
// SALVAR SERVER
// =====================

function salvarServer(){

server = document.getElementById("serverInput").value

localStorage.setItem("server", server)

document.getElementById("serverPage").classList.add("hidden")
document.getElementById("loginPage").classList.remove("hidden")

}


// =====================
// LOGIN
// =====================

async function login(){

let nome = document.getElementById("loginUser").value
let senha = document.getElementById("loginPass").value

let res = await fetch(server + "/api/login",{
method:"POST",
headers:{
"Content-Type":"application/json"
},
body:JSON.stringify({
nome,
senha
})
})

let data = await res.json()

if(data.token){

localStorage.setItem("token", data.token)

alert("Login realizado!")

carregarPerfil()

document.getElementById("loginPage").classList.add("hidden")
document.getElementById("postsArea").classList.remove("hidden")

carregarPosts()

}else{

alert(data.erro)

}

}


// =====================
// CADASTRO
// =====================

async function cadastro(){

let nome = document.getElementById("cadUser").value
let email = document.getElementById("cadEmail").value
let senha = document.getElementById("cadPass").value

let res = await fetch(server + "/api/cadastro",{
method:"POST",
headers:{
"Content-Type":"application/json"
},
body:JSON.stringify({
nome,
email,
senha
})
})

let data = await res.json()

alert(JSON.stringify(data))

}


// =====================
// TROCAR TELAS
// =====================

function abrirCadastro(){

document.getElementById("loginPage").classList.add("hidden")
document.getElementById("cadastroPage").classList.remove("hidden")

}

function voltarLogin(){

document.getElementById("cadastroPage").classList.add("hidden")
document.getElementById("loginPage").classList.remove("hidden")

}


// =====================
// CARREGAR PERFIL
// =====================

async function carregarPerfil() {

let res = await fetch(server + "/api/perfil",{
headers:{
token:localStorage.getItem("token")
}
})

let data = await res.json()

let nomeEl = document.getElementById("perfilNome")
let emailEl = document.getElementById("perfilEmail")
let imgEl = document.getElementById("perfilImg")

if(nomeEl) nomeEl.innerText = data.usuario || ""
if(emailEl) emailEl.value = data.email || ""

const imgPadrao = "https://i.imgur.com/4M34hi2.png"

if(imgEl){

if(data.img && data.img.trim() !== ""){
imgEl.src = data.img
}else{
imgEl.src = imgPadrao
}

imgEl.onerror = () => {
imgEl.src = imgPadrao
}

}

}


// =====================
// SALVAR EMAIL
// =====================

async function salvarEmail(){

let email = document.getElementById("perfilEmail").value

await fetch(server + "/api/perfil/email",{
method:"POST",
headers:{
"Content-Type":"application/json",
token:localStorage.getItem("token")
},
body:JSON.stringify({
email
})
})

alert("Email atualizado")

}


// =====================
// UPLOAD IMG
// =====================

async function uploadImg(){

let file = document.getElementById("imgInput").files[0]

if(!file){
alert("Escolha uma imagem")
return
}

let formData = new FormData()
formData.append("image", file)

try{

let res = await fetch(
"https://api.imgbb.com/1/upload?key=4dafd4142c63dbc8d016e78a2d1ed96e",
{
method:"POST",
body:formData
}
)

let data = await res.json()

let url = data.data.url

await fetch(server + "/api/perfil/img",{
method:"POST",
headers:{
"Content-Type":"application/json",
token:localStorage.getItem("token")
},
body:JSON.stringify({
img:url
})
})

alert("Imagem atualizada com sucesso")

carregarPerfil()

}catch(err){

console.error(err)
alert("Erro ao enviar imagem")

}
}

document.getElementById("postMidia").addEventListener("change", function(){

let file = this.files[0]

if(!file) return

let url = URL.createObjectURL(file)

let preview = document.getElementById("previewMidia")

preview.src = url
preview.classList.remove("hidden")

})

async function criarPost(){

let texto = document.getElementById("postTexto").value
let file = document.getElementById("postMidia").files[0]

let midia = null
let tipo = null

if(file){

let formData = new FormData()
formData.append("image", file)

let resUpload = await fetch(
"https://api.imgbb.com/1/upload?key=4dafd4142c63dbc8d016e78a2d1ed96e",
{
method:"POST",
body:formData
}
)

let dataUpload = await resUpload.json()

midia = dataUpload.data.url
tipo = "imagem"

}

let res = await fetch(server + "/api/postar",{

method:"POST",

headers:{
"Content-Type":"application/json",
token:localStorage.getItem("token")
},

body:JSON.stringify({
texto,
midia,
tipo
})

})

let data = await res.json()

if(data.status === "ok"){

document.getElementById("postTexto").value = ""
document.getElementById("postMidia").value = ""
document.getElementById("previewMidia").classList.add("hidden")

carregarPosts()

}

}
async function carregarPosts(){
    let res = await fetch(server + "/api/posts");
    let posts = await res.json();
    let feed = document.getElementById("feedPosts");
    feed.innerHTML = "";

    for(let post of posts){
        let html = `
        <div class="post">
            <div class="post-header">
                <span class="postUser">@${post.usuario}</span>
            </div>
            
            <div class="post-text">${post.texto || ""}</div>

            ${post.midia ? `<div class="post-media"><img src="${post.midia}"></div>` : ""}

            <div class="postActions">
                <button class="btn-action" onclick="likePost('${post.id}')">
                    👍 <span>${post.likes}</span>
                </button>
                <button class="btn-action" onclick="dislikePost('${post.id}')">
                    👎 <span>${post.dislikes}</span>
                </button>
            </div>
        </div>
        `;
        feed.innerHTML += html;
    }
}
async function likePost(id){

await fetch(server + "/api/like",{

method:"POST",

headers:{
"Content-Type":"application/json",
token:localStorage.getItem("token")
},

body:JSON.stringify({id})

})

carregarPosts()

}
async function dislikePost(id){

await fetch(server + "/api/dislike",{

method:"POST",

headers:{
"Content-Type":"application/json",
token:localStorage.getItem("token")
},

body:JSON.stringify({id})

})

carregarPosts()

}


// =====================
// AUTO LOGIN
// =====================

window.onload = async () => {

let savedServer = localStorage.getItem("server")
let token = localStorage.getItem("token")

if(savedServer){

server = savedServer

document.getElementById("serverPage").classList.add("hidden")
document.getElementById("perfil").classList.add("hidden")

}

if(server && token){

let res = await fetch(server + "/api/token",{
method:"POST",
headers:{
"Content-Type":"application/json"
},
body:JSON.stringify({
token
})
})

let data = await res.json()

if(data.valido){

alert("Bem vindo " + data.usuario)

carregarPerfil()

document.getElementById("loginPage").classList.add("hidden")
document.getElementById("postsArea").classList.remove("hidden")

carregarPosts()

return

}

}


}