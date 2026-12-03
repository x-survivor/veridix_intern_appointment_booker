import Logo from "@/shared/components/logoSVG"
const Loading = () => {
    return (
        <section className="w-screen h-screen flex justify-center items-center bg-background animate-pulse">
            <Logo className="w-1/2"/>
        </section>
    )
}

export default Loading