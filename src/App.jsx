import { useState } from 'react'
import toast, { Toaster } from 'react-hot-toast'
import './App.css'
import JoinCreateChat
 from './components/joinCreateChat'
function App() {
  const [count, setCount] = useState(0)

  return (
   <div className="p-4 text-center">
    {/*} <h1 className="text-2xl font-bold">This is main page</h1>
      
      <button
        className="mt-4 px-4 py-2 bg-blue-500 text-white rounded"
        onClick={() => toast.success("This is toast me")}
      >
        Click Me
      </button>

      
      <Toaster position="top-right" reverseOrder={false} />*/}
    
      <JoinCreateChat />
    </div>
  )
}

export default App
