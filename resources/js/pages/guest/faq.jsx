import GuestLayout from '../../layouts/guestlayout';
import Dropdown from '../../components/guest/faq/dropdown';

export default function FaqPage() {
    const faqItems = [
        {
            question: 'Apa itu Desrone?',
            answer: 'Desrone merupakan sistem pendukung keputusan yang membantu pengguna memilih drone berdasarkan kebutuhan dan preferensi mereka.',
        },
        {
            question: 'Bagaimana cara mendapatkan rekomendasi drone?',
            answer: 'Pengguna dapat memasukkan preferensi yang tersedia pada halaman Rekomendasi untuk memperoleh alternatif drone yang sesuai.',
        },
        {
            question: 'Apakah Desrone menyediakan informasi spesifikasi drone?',
            answer: 'Ya, pengguna dapat melihat informasi drone melalui halaman Etalase.',
        },
        {
            question: 'Apakah Desrone menjual drone secara langsung?',
            answer: 'Tidak. Desrone merupakan sistem pendukung keputusan, bukan platform penjualan drone.',
        },
    ];

    return (
        <GuestLayout>
            <section className="w-full bg-white pt-28 pb-20">
                <div className="mx-auto w-full max-w-7xl px-6 lg:px-10">
                    <div className="w-full border-b border-[#ACC1BB]/50 py-10 text-center md:py-14">
                        <div className="mx-auto max-w-2xl px-4">
                            <h1 className="text-3xl font-bold leading-tight tracking-tight text-[#19434A] sm:text-4xl">
                                Frequently Asked{' '}
                                <span className="font-semibold italic text-[#374C30]">
                                    Questions
                                </span>
                            </h1>
                            <p className="mt-3 text-sm leading-relaxed text-[#3D524F] sm:text-base">
                                Temukan jawaban dari pertanyaan seputar Desrone.
                            </p>
                        </div>
                    </div>

                    <div className="mt-10">
                        <Dropdown items={faqItems} />
                    </div>
                </div>
            </section>
        </GuestLayout>
    );
}
