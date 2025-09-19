import React from 'react';

const SectionSkeleton: React.FC<{ children: React.ReactNode; hasHeader?: boolean }> = ({ children, hasHeader = true }) => (
    <div className="mt-8 bg-[#2a2f34] rounded-xl shadow-lg overflow-hidden">
        {hasHeader && (
             <div className="p-4 sm:p-6 border-b border-zinc-700/50">
                <div className="bg-zinc-700/50 animate-pulse rounded h-6 w-1/2" />
            </div>
        )}
        <div className="p-4 sm:p-6 space-y-4">
            {children}
        </div>
    </div>
);

const DossierDisplaySkeleton: React.FC = () => {
    return (
        <div className="mt-4 space-y-6">
            <SectionSkeleton hasHeader={false}>
                <div className="bg-zinc-700/50 animate-pulse rounded h-8 w-1/2 mb-2" />
                <div className="bg-zinc-700/50 animate-pulse rounded h-6 w-1/3 mb-4" />
                 <div className="space-y-2">
                    <div className="bg-zinc-700/50 animate-pulse rounded h-4 w-full" />
                    <div className="bg-zinc-700/50 animate-pulse rounded h-4 w-full" />
                    <div className="bg-zinc-700/50 animate-pulse rounded h-4 w-5/6" />
                </div>
            </SectionSkeleton>

            <SectionSkeleton>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-1 space-y-3">
                        <div className="bg-zinc-700/50 animate-pulse rounded-lg h-16" />
                        <div className="bg-zinc-700/50 animate-pulse rounded-lg h-16" />
                    </div>
                    <div className="md:col-span-2 space-y-4">
                        <div className="bg-zinc-700/50 animate-pulse rounded-lg h-24" />
                        <div className="bg-zinc-700/50 animate-pulse rounded-lg h-24" />
                    </div>
                </div>
            </SectionSkeleton>

            <SectionSkeleton>
                <div className="p-4 bg-zinc-800 rounded-lg mb-4">
                    <div className="bg-zinc-700/50 animate-pulse rounded h-5 w-1/4 mb-2" />
                    <div className="bg-zinc-700/50 animate-pulse rounded h-10 w-1/3 mb-3" />
                    <div className="bg-zinc-700/50 animate-pulse rounded h-4 w-full" />
                </div>
                <div className="space-y-3">
                    <div className="bg-zinc-700/50 animate-pulse rounded-lg h-20" />
                    <div className="bg-zinc-700/50 animate-pulse rounded-lg h-20" />
                </div>
            </SectionSkeleton>

            <SectionSkeleton>
                <div className="bg-zinc-700/50 animate-pulse rounded h-4 w-full mb-4" />
                 <div className="space-y-3">
                    <div className="bg-zinc-700/50 animate-pulse rounded-lg h-24" />
                    <div className="bg-zinc-700/50 animate-pulse rounded-lg h-24" />
                 </div>
            </SectionSkeleton>
        </div>
    );
};

export default DossierDisplaySkeleton;
