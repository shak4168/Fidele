type Avatar = {
    name: string
    active?: boolean // ?는 생략해도 된다는 뜻
}

// 이름의 뒤 두 글자를 동그라미에 보여준다.
export default function Avatar({ name, active = true }: Avatar) {
    return (
        <span
            aria-hidden="true"
            className={`flex size-11 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
                active ? 'bg-indigo-100 text-indigo-800' : 'bg-slate-100 text-slate-400'
            }`}
        >
      {name.slice(-2)}
    </span>
    )
}