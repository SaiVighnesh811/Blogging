import { useState } from 'react';
import Avatar from './Avatar';
import { formatDistanceToNow } from 'date-fns';
import { Trash2 } from 'lucide-react';

const CommentBox = ({ comment, currentUserId, onDelete }) => {
  return (
    <div className="flex justify-between items-start mb-4 group">
      <div className="flex gap-3 text-sm">
        <Avatar src={comment.author.profilePicture} size="sm" />
        <div>
          <span className="font-semibold mr-2">{comment.author.username}</span>
          <span>{comment.text}</span>
          <div className="text-xs text-gray-400 mt-1">
            {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
          </div>
        </div>
      </div>
      
      {currentUserId === comment.author._id && (
        <button 
          onClick={() => onDelete(comment._id)} 
          className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};

export default CommentBox;
