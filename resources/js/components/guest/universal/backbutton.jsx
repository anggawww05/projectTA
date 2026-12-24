export default function BackButton({ icon, text, onClick }) {
    const handleClick = () => {
        if (onClick) {
            onClick();
            return;
        }
        window.history.back();
    };

    return (
        <button
            type="button"
            onClick={handleClick}
            className="inline-flex w-fit cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#1B424C] px-5 py-2 text-sm font-medium text-white transition-colors duration-300 hover:bg-[#374C30]"
        >
            {icon}
            <span>{text}</span>
        </button>
    );
}
