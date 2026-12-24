import { Head } from '@inertiajs/react';
import GuestLayout from '../../layouts/guestlayout';
import AboutSection from '../../components/guest/home/aboutsection';
import DeveloperSection from '../../components/guest/home/developersection';
import HeroSection from '../../components/guest/home/herosection';
import ServiceSection from '../../components/guest/home/servicesection';
import WorkflowSection from '../../components/guest/home/workflowsection';

export default function Welcome() {
    return (
        <GuestLayout>
            <Head />
            <div className="relative overflow-x-clip bg-white">
                <HeroSection />
                <ServiceSection />
                <WorkflowSection />
                <AboutSection />
                <DeveloperSection />
            </div>
        </GuestLayout>
    );
}
