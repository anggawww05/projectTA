export default function Button({ icon, text, onClick }) {
    return (
        <button
            type="button"
            onClick={onClick}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#1B424C] px-6 py-3 text-sm font-semibold text-white transition-colors duration-300 hover:bg-[#374C30]"
        >
            {icon}
            <span>{text}</span>
        </button>
    );
}
