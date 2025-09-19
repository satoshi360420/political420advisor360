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

const BriefingDisplaySkeleton: React.FC = () => {
    return (
        <div className="mt-4 space-y-6">
            <SectionSkeleton hasHeader={false}>
                <div className="bg-zinc-700/50 animate-pulse rounded h-8 w-3/4 mb-2" />
                <div className="bg-zinc-700/50 animate-pulse rounded h-6 w-1/2 mb-4" />
                <div className="space-y-2">
                    <div className="bg-zinc-700/50 animate-pulse rounded h-4 w-full" />
                    <div className="bg-zinc-700/50 animate-pulse rounded h-4 w-full" />
                    <div className="bg-zinc-700/50 animate-pulse rounded h-4 w-5/6" />
                </div>
            </SectionSkeleton>

            <SectionSkeleton>
                <div className="flex flex-col md:flex-row gap-6">
                    <div className="flex-shrink-0 p-4">
                        <div className="bg-zinc-700/50 animate-pulse rounded-lg h-24 w-24 mx-auto" />
                    </div>
                    <div className="flex-grow grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="bg-zinc-700/50 animate-pulse rounded-lg h-16" />
                        <div className="bg-zinc-700/50 animate-pulse rounded-lg h-16" />
                        <div className="bg-zinc-700/50 animate-pulse rounded-lg h-16" />
                        <div className="bg-zinc-700/50 animate-pulse rounded-lg h-16" />
                    </div>
                </div>
            </SectionSkeleton>
            
            <SectionSkeleton>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div className="bg-zinc-700/50 animate-pulse rounded-lg h-32" />
                    <div className="bg-zinc-700/50 animate-pulse rounded-lg h-32" />
                    <div className="bg-zinc-700/50 animate-pulse rounded-lg h-32" />
                    <div className="bg-zinc-700/50 animate-pulse rounded-lg h-32" />
                    <div className="bg-zinc-700/50 animate-pulse rounded-lg h-32" />
                    <div className="bg-zinc-700/50 animate-pulse rounded-lg h-32" />
                </div>
            </SectionSkeleton>

            <SectionSkeleton>
                <div className="relative pl-5 border-l-2 border-zinc-700/50 space-y-8">
                    {[...Array(3)].map((_, index) => (
                        <div key={index} className="relative">
                            <div className="absolute -left-[1.30rem] top-1.5 h-4 w-4 bg-zinc-700/50 rounded-full border-4 border-[#2a2f34]"></div>
                            <div className="bg-zinc-700/50 animate-pulse rounded h-4 w-1/4 mb-2" />
                            <div className="bg-zinc-700/50 animate-pulse rounded h-5 w-3/4 mb-1" />
                            <div className="bg-zinc-700/50 animate-pulse rounded h-4 w-full" />
                        </div>
                    ))}
                </div>
            </SectionSkeleton>

            <SectionSkeleton>
                <div className="bg-zinc-700/50 animate-pulse rounded-lg h-48" />
            </SectionSkeleton>
        </div>
    );
};

export default BriefingDisplaySkeleton;