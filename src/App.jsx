import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { PlusCircle, Trash2, Check, Sun, Moon, LogOut } from 'lucide-react'
import { v4 as uuidv4 } from 'uuid'

export default function App(){
  const [users, setUsers] = useState(() => {
    try { return JSON.parse(localStorage.getItem("todo.users") || "{}") }
    catch { return {} }
  })
  const [currentUser, setCurrentUser] = useState(() => localStorage.getItem("todo.currentUser") || "")
  const [tasks, setTasks] = useState([])
  const [text, setText] = useState('')
  const [priority, setPriority] = useState('Low')
  const [dueDate, setDueDate] = useState('')
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [dark, setDark] = useState(true)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  // load tasks for logged user
  useEffect(() => {
    if (currentUser && users[currentUser]) {
      setTasks(users[currentUser].tasks || [])
    }
  }, [currentUser])

  // save users & tasks
  useEffect(() => {
    if (currentUser) {
      setUsers(prev => {
        const updated = { ...prev, [currentUser]: { ...prev[currentUser], tasks } }
        localStorage.setItem("todo.users", JSON.stringify(updated))
        return updated
      })
    }
  }, [tasks])

  useEffect(() => {
    document.body.className = dark ? "dark" : "light"
  }, [dark])

  function handleLogin(e) {
    e.preventDefault()
    if (!username.trim() || !password.trim()) {
      setError("Enter username and password")
      return
    }
    if (!users[username]) {
      // register new user
      setUsers(prev => {
        const updated = { ...prev, [username]: { password, tasks: [] } }
        localStorage.setItem("todo.users", JSON.stringify(updated))
        return updated
      })
    } else {
      // check password
      if (users[username].password !== password) {
        setError("Wrong password!")
        return
      }
    }
    setCurrentUser(username)
    localStorage.setItem("todo.currentUser", username)
    setUsername("")
    setPassword("")
    setError("")
  }

  function logout() {
    setCurrentUser("")
    localStorage.removeItem("todo.currentUser")
    setTasks([])
  }

  function addTask(e){
    e.preventDefault()
    if(!text.trim()) return
    const task = { id: uuidv4(), text: text.trim(), done:false, priority, dueDate }
    setTasks(prev => [task, ...prev])
    setText('')
    setPriority('Low')
    setDueDate('')
  }

  function toggleDone(id){ setTasks(prev => prev.map(t => t.id===id ? {...t, done: !t.done} : t)) }
  function removeTask(id){ setTasks(prev => prev.filter(t => t.id!==id)) }
  function clearCompleted(){ setTasks(prev => prev.filter(t => !t.done)) }

  const visible = tasks.filter(t => {
    if(filter==='active' && t.done) return false
    if(filter==='done' && !t.done) return false
    if(search && !t.text.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  const total = tasks.length
  const activeCount = tasks.filter(t=>!t.done).length
  const completed = tasks.filter(t=>t.done).length

  if (!currentUser) {
    // LOGIN SCREEN
    return (
      <div className="login-container">
        <form className="login-form" onSubmit={handleLogin}>
          <h2> Login Here 🔑</h2>
          {error && <p className="error">{error}</p>}
          <input placeholder="Username" value={username} onChange={e=>setUsername(e.target.value)} />
          <input type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} />
          <button type="submit">Login / Register</button>
          <p id='note'>Note: Remember Your Credentials☠️</p>
        </form>
      </div>
    )
  }

  return (
    <>
      <header className="app-header">
        <h1>📌 {currentUser}'s To-Do App</h1>
        {/* <nav>
          <a href="#">Home</a>
          <a href="#">Features</a>
          <a href="#">About</a>
        </nav> */}
        <div style={{display:'flex', gap:'10px'}}>
          <button className="theme-btn" onClick={()=> setDark(d=>!d)}>
            {dark ? <Sun size={20} color="yellow"/> : <Moon size={20} color="black"/>}
          </button>
          <button className="logout-btn" onClick={logout}>
            <LogOut size={20} color="red"/> Logout
          </button>
        </div>
      </header>

      <main className="app-container">
        <form onSubmit={addTask}>
          <input value={text} onChange={e=>setText(e.target.value)} placeholder="Task description..." />
          <select value={priority} onChange={e=>setPriority(e.target.value)}>
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>
          <input type="date" value={dueDate} onChange={e=>setDueDate(e.target.value)} />
          <button><PlusCircle size={18}/> Add</button>
        </form>

        <div className="search-bar">
          <input placeholder="Search tasks..." value={search} onChange={e=>setSearch(e.target.value)} />
        </div>

        <div className="filters">
          <div className="left">
            <button className={filter==='all' ? 'active' : ''} onClick={()=>setFilter('all')}>All</button>
            <button className={filter==='active' ? 'active' : ''} onClick={()=>setFilter('active')}>Active</button>
            <button className={filter==='done' ? 'active' : ''} onClick={()=>setFilter('done')}>Completed</button>
          </div>
          <button onClick={clearCompleted}>Clear Done</button>
        </div>

        <div className="stats">
          <span>Total: {total}</span>
          <span>Active: {activeCount}</span>
          <span>Done: {completed}</span>
        </div>

        <div className="task-list">
          <AnimatePresence>
            {visible.map(task => (
              <motion.div 
                key={task.id} 
                layout
                initial={{opacity:0,y:20}} 
                animate={{opacity:1,y:0}} 
                exit={{opacity:0,y:-20}}
                className={`task ${task.done ? 'done' : ''}`} 
                style={{ background: task.done ? '#a5d6a7' : '#ffd54f' }}
              >
                <div className="info">
                  <span>{task.text}</span>
                  <small>Priority: {task.priority} {task.dueDate && `| Due: ${task.dueDate}`}</small>
                </div>
                <div style={{display:'flex',gap:'10px'}}>
                  <button onClick={()=>toggleDone(task.id)}>
                    <Check size={18} color={task.done ? 'green' : 'black'}/>
                  </button>
                  <button onClick={()=>removeTask(task.id)}>
                    <Trash2 size={18} color="red"/>
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </main>

      <footer className="app-footer">
        <p>© {new Date().getFullYear()} To-Do App. Logged in as <b>{currentUser}</b></p>
      </footer>
    </>
  )
}
