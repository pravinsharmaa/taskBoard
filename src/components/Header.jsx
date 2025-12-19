import React from 'react'
import logo from "/img/arkfa-technologies.png"

const Header = () => {
  return (
    <div className='header'>
        <img 
            src={logo} 
            alt="arkfa-logo" 
            className="header-logo"
        />

        <h1 className="header-title">To-Do App</h1>
        
        <p className="header-subtitle">Organize your tasks efficiently</p>
    </div>
  )
}

export default Header