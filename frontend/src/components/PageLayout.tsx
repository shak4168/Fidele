import type { ReactNode } from 'react'
import { Link } from 'react-router'

type PageLayoutProps = {
    title: string
    backTo?: string
    children: ReactNode
}

export default function PageLayout({ title, backTo = '/', children }: PageLayoutProps) {
    return (
        <div className="min-h-dvh bg-slate-50">
            <header className="bg-indigo-950 px-5 py-4 text-white">
                <div className="mx-auto flex max-w-md items-center gap-3">
                    <Link to={backTo} className="rounded-lg bg-white/10 px-3 py-2 text-sm">
                        뒤로
                    </Link>
                    <h1 className="text-lg font-bold">{title}</h1>
                </div>
            </header>
            <main className="mx-auto max-w-md space-y-4 p-5">{children}</main>
        </div>
    )
}