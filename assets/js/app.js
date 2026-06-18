const cl = console.log;

const BASE_URL = `https://xhr-post-gen-fun-async-await-default-rtdb.asia-southeast1.firebasedatabase.app/`

const POST_URL = `${BASE_URL}/posts.json`

const postForm = document.getElementById('postForm')
const titleControl = document.getElementById('title')
const bodyControl = document.getElementById('body')
const userIdControl = document.getElementById('userId')
const addPostBtn = document.getElementById('addPostBtn')
const updatePostBtn = document.getElementById('updatePostBtn')
const spinner = document.getElementById('spinner')

let postsArr = []

function snackbar (msg, icon) {
    Swal.fire({
        title: msg,
        icon: icon,
        timer: 3000
    })
}

function createPostCards(arr) {
    const postContainer = document.getElementById('postContainer')
    let result = ''
    arr.forEach(post => {
        result += `
            <div class="col-md-3 mb-3" id="${post.id}">

                <div class="card post-card h-100">
                    <div class="card-header">
                        <h3>
                           ${post.title}
                        </h3>
                    </div>

                    <div class="card-body">
                        <p>
                            ${post.body}
                        </p>
                    </div>

                    <div class="card-footer d-flex justify-content-between">
                        <button onclick="onEdit(this)" class="btn btn-sm btn-outline-info"> Edit </button>
                        <button onclick="onRemove(this)" class="btn btn-sm btn-outline-danger"> Remove </button>
                    </div>
                </div>
            </div>
        `
    })

    postContainer.innerHTML = result
}

function createSingleCard (obj) {
    let col = document.createElement('div')
    col.className = `col-md-3 mb-3`
    col.id = obj.id

    col.innerHTML = `
        <div class="card post-card h-100">
            <div class="card-header">
                <h3>
                    ${obj.title}
                </h3>
            </div>

            <div class="card-body">
                <p>
                    ${obj.body}
                </p>
            </div>
            <div class="card-footer d-flex justify-content-between">
                <button onclick="onEdit(this)" class="btn btn-sm btn-outline-info"> Edit </button>
                <button onclick="onRemove(this)" class="btn btn-sm btn-outline-danger"> Remove </button>
            </div>
        </div>
    `

    const postContainer = document.getElementById('postContainer')
    postContainer.prepend(col)
    snackbar(
        `New Card with id ${obj.id} created successfully !!!`,
        'success'
    )
}

async function fetchPosts () {
    try{
        spinner.classList.remove('d-none')
        let res = await fetch (POST_URL, {
            method: `GET`,
            body: null,
            headers: {
            'Content-type': 'application/json',
            Auth: 'TOKEN LS'
          }
        })
        // cl(res) // Response ok, status,
        if (res.ok) {
            let data = await res.json()
            for (const key in data) {
                postsArr.unshift({ ...data[key], id: key })
            }
            createPostCards(postsArr)
        } else {
            throw new Error(res)
        }
    } catch (err) {
        snackbar(err, 'error')
    } finally {
        spinner.classList.add('d-none')
    }
}

fetchPosts()

async function onPostAdd (eve) {
    eve.preventDefault()
    spinner.classList.remove('d-none')

    if(
        !titleControl.value.trim() ||
        !bodyControl.value.trim() ||
        !userIdControl.value
    ){
        spinner.classList.add('d-none')
        snackbar('All fields are required !!!', 'warning')
        return
    }

    try {
        let POST_OBJ = {
            title: titleControl.value,
            body: bodyControl.value,
            userId: userIdControl.value
        }

        let res = await fetch(POST_URL, {
            method: 'POST',
            body: JSON.stringify(POST_OBJ),
            headers: {
                'Content-Type': 'application/json',
                Auth: 'Token'
            }
        })

        if (res.ok) {
            let data = await res.json()
            POST_OBJ.id = data.name
            postForm.reset()
            createSingleCard(POST_OBJ)
        }else{
            throw new Error(`Somthing went wrong !!!`)
        }
    } catch (err) {
        snackbar(err, 'error')
    } finally {
        spinner.classList.add('d-none')
    }
}

async function onEdit(ele) {

    spinner.classList.remove('d-none')
    let EDIT_ID = ele.closest('.col-md-3').id
    localStorage.setItem('EDIT_ID', EDIT_ID)
    let EDIT_URL = `${BASE_URL}/posts/${EDIT_ID}.json`

    try {
        let res = await fetch(EDIT_URL, {
            method: 'GET',
            body: null
        })

        if (res.ok) {
            let data = await res.json()

            titleControl.value = data.title
            bodyControl.value = data.body
            userIdControl.value = data.userId

            addPostBtn.classList.add('d-none')
            updatePostBtn.classList.remove('d-none')

            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            })
        } else {
            throw new Error(res)
        }
    } catch (err) {
        snackbar(err, 'error')
    } finally {
        spinner.classList.add('d-none')
    }
}

async function onPostUpdate () {
    spinner.classList.remove('d-none')
    if(
        !titleControl.value.trim() ||
        !bodyControl.value.trim() ||
        !userIdControl.value
    ){
        spinner.classList.add('d-none')
        snackbar('All fields are required !!!', 'warning')
        return
    }

    try {
        let UPDATE_ID = localStorage.getItem('EDIT_ID')
        let UPDATE_URL = `${BASE_URL}/posts/${UPDATE_ID}.json`

        let UPDATED_OBJ = {
            title: titleControl.value,
            body: bodyControl.value,
            userId: userIdControl.value,
            id: UPDATE_ID
        }

        let res = await fetch(UPDATE_URL, {
            method: 'PATCH',
            body: JSON.stringify(UPDATED_OBJ)
        })

        if (res.ok) {

            let data = await res.json()
            postForm.reset()
            let col = document.getElementById(UPDATE_ID)

            col.querySelector('.card-header h3').innerHTML = data.title
            col.querySelector('.card-body p').innerHTML = data.body

            col.scrollIntoView({
                behavior: 'smooth',
                block: 'center'
            })

            updatePostBtn.classList.add('d-none')
            addPostBtn.classList.remove('d-none')
            localStorage.removeItem('EDIT_ID')

            snackbar(
                `Post with id ${UPDATE_ID} updated successfully !!!`,
                'success'
            )
        }
    } catch (err) {
        snackbar(err, 'error')
    } finally {
        spinner.classList.add('d-none')
    }
}

async function onRemove(ele){
    let REMOVE_ID = ele.closest('.col-md-3').id
    let REMOVE_URL = `${BASE_URL}/posts/${REMOVE_ID}.json`

    Swal.fire({
        title: 'Are you sure?',
        text: 'Do you want to remove this post?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, Remove',
        cancelButtonText: 'Cancel'
    })
    .then(async result => {

        if(result.isConfirmed){
            spinner.classList.remove('d-none')
            try{
                let res = await fetch(REMOVE_URL, {
                    method: 'DELETE',
                    body: null
                })

                if(res.ok){

                    document.getElementById(REMOVE_ID).remove()
                    snackbar(
                        `Post with id ${REMOVE_ID} removed successfully !!!`,
                        'success'
                    )

                }else{
                    throw new Error('Something went wrong !!!')
                }

            }catch(err){
                snackbar(err, 'error')
            }finally{
                spinner.classList.add('d-none')
            }
        }
    })
}

postForm.addEventListener('submit', onPostAdd)
updatePostBtn.addEventListener('click', onPostUpdate)