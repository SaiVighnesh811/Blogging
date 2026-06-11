import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema({
  post: {
    type: mongoose.Schema.ObjectId,
    ref: 'Post',
    required: true
  },
  author: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  text: {
    type: String,
    required: [true, 'Please provide comment text'],
    maxlength: [500, 'Comment cannot be more than 500 characters']
  },
  likes: [{
    type: mongoose.Schema.ObjectId,
    ref: 'User'
  }]
}, { timestamps: true });

// After a comment is saved, update the post's comment count
commentSchema.post('save', async function() {
  const Post = mongoose.model('Post');
  const count = await this.model('Comment').countDocuments({ post: this.post });
  await Post.findByIdAndUpdate(this.post, { commentsCount: count });
});

// After a comment is removed, update the post's comment count
commentSchema.post('remove', async function() {
  const Post = mongoose.model('Post');
  const count = await this.model('Comment').countDocuments({ post: this.post });
  await Post.findByIdAndUpdate(this.post, { commentsCount: count });
});
// Handle document deletion correctly in newer mongoose versions using DeleteMany, FindOneAndDelete, etc.
commentSchema.post('findOneAndDelete', async function(doc) {
  if (doc) {
    const Post = mongoose.model('Post');
    const count = await mongoose.model('Comment').countDocuments({ post: doc.post });
    await Post.findByIdAndUpdate(doc.post, { commentsCount: count });
  }
});


export default mongoose.model('Comment', commentSchema);
