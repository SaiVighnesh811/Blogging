const Avatar = ({ src, username, size = 'md', className = '' }) => {
  const sizes = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-16 h-16 text-xl',
    xl: 'w-32 h-32 text-4xl'
  };

  const finalSrc = src?.startsWith('/') 
    ? `http://localhost:5000${src}` 
    : src;

  return (
    <div className={`rounded-full overflow-hidden border border-[#E5E3FF] bg-brand-100 flex-shrink-0 flex items-center justify-center font-bold text-primary ${sizes[size]} ${className}`}>
      {finalSrc ? (
        <img
          src={finalSrc}
          alt={username || "avatar"}
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
      ) : (
        <span>{username?.[0]?.toUpperCase() || '?'}</span>
      )}
    </div>
  );
};

export default Avatar;
