import type { ReactNode } from 'react'
import { Link } from 'react-router'

type PageLayoutProps = {
    title: string
    backTo?: string
    children: ReactNode
}

export default function PageLayout({ title, backTo = '/', children }: PageLayoutProps) {
    return (
        <div className="min-h-dvh bg-stone-50">
            <header className="rounded-b-[2rem] bg-linear-to-br from-indigo-950 to-indigo-800 px-5 pb-7 pt-5 text-white">
                <div className="mx-auto max-w-md">
                    <Link to={backTo} className="text-sm text-indigo-200">
                        ‹ 뒤로
                    </Link>
                    <h1 className="mt-3 text-2xl font-bold">{title}</h1>
                </div>
            </header>
            <main className="mx-auto max-w-md space-y-4 px-5 pb-8 pt-5">{children}</main>
        </div>
    )
}