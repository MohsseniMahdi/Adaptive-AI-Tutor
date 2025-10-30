
import React from 'react';

export const LoadingSpinner: React.FC<{ message: string }> = ({ message }) => {
  const messages = [
    "Analyzing your learning style...",
    "Consulting with digital mentors...",
    "Crafting your unique curriculum...",
    "Assembling knowledge modules...",
    "Plotting your path to mastery...",
    "Just one moment, excellence is loading..."
  ];

  const [displayMessage, setDisplayMessage] = React.useState(messages[0]);

  React.useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      index = (index + 1) % messages.length;
      setDisplayMessage(messages[index]);
    }, 2500);

    return () => clearInterval(interval);
     // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex flex-col items-center justify-center space-y-4">
      <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-sky-400"></div>
      <h2 className="text-xl font-semibold text-sky-300">{message}</h2>
      <p className="text-slate-400 transition-opacity duration-500">{displayMessage}</p>
    </div>
  );
};
