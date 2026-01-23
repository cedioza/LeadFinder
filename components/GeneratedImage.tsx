
import React from 'react';

interface GeneratedImageProps {
    title: string;
}

const GeneratedImage: React.FC<GeneratedImageProps> = ({ title }) => {
    return (
        <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/5 flex flex-col items-center justify-center p-6 text-center border-2 border-dashed border-primary/20 rounded-xl overflow-hidden relative">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(19,127,236,0.1),transparent)]" />
            <span className="material-symbols-outlined text-5xl text-primary mb-3 animate-pulse">auto_awesome</span>
            <h3 className="text-sm font-bold text-primary mb-1">AI Generated Visual</h3>
            <p className="text-[10px] text-primary/60 font-medium uppercase tracking-tight">Processing features for: {title}</p>

            <div className="absolute bottom-4 left-4 right-4 flex gap-1 h-1">
                {[...Array(8)].map((_, i) => (
                    <div
                        key={i}
                        className="flex-1 bg-primary/20 rounded-full overflow-hidden"
                    >
                        <div
                            className="h-full bg-primary animate-shimmer"
                            style={{
                                width: '100%',
                                animationDelay: `${i * 0.15}s`,
                                animationDuration: '1.5s'
                            }}
                        />
                    </div>
                ))}
            </div>
        </div>
    );
};

export default GeneratedImage;
