import { useState } from 'react'
import LoginPage from './pages/LoginPage'

function App() {
    const [loggedIn, setLoggedIn] = useState(false)

    if (!loggedIn) {
        return <LoginPage onSuccess={() => setLoggedIn(true)} />
    }

    return <p className="p-4">로그인 성공</p>
}

export default App