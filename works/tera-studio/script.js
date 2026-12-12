// CUSTOM CURSOR

const cursor = document.querySelector('.cursor')

document.addEventListener('mousemove', (e) => {
  cursor.style.left = e.clientX + 'px'
  cursor.style.top = e.clientY + 'px'
})

// SCROLL REVEAL

const reveals = document.querySelectorAll('.section')

function revealSections() {
  reveals.forEach((section) => {
    const top = section.getBoundingClientRect().top
    const windowHeight = window.innerHeight

    if (top < windowHeight - 120) {
      section.classList.add('reveal', 'active')
    }
  })
}

window.addEventListener('scroll', revealSections)
revealSections()

// ACTIVE NAV

const sections = document.querySelectorAll('section')
const navLinks = document.querySelectorAll('nav a')

window.addEventListener('scroll', () => {
  let current = ''

  sections.forEach((section) => {
    const sectionTop = section.offsetTop

    if (pageYOffset >= sectionTop - 300) {
      current = section.getAttribute('id')
    }
  })

  navLinks.forEach((link) => {
    link.classList.remove('active')

    if (link.getAttribute('href').includes(current)) {
      link.classList.add('active')
    }
  })
})

// NAVBAR TOGGLE

const menuBtn = document.querySelector('.menu-btn')
const navMenu = document.querySelector('.navbar')
const navLink = document.querySelectorAll('.nav-link')

menuBtn.addEventListener('click', () => {
  navMenu.classList.toggle('active')
  menuBtn.classList.toggle('open') // Optional: for animating the ☰ button
})

// Automatically CLOSE the menu when any link is clicked
navLink.forEach((link) => {
  link.addEventListener('click', () => {
    navMenu.classList.remove('active')
    menuBtn.classList.remove('open')
  })
})
