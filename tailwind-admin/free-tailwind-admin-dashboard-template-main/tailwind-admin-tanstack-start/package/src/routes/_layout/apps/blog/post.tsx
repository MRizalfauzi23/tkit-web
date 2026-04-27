import { createFileRoute } from '@tanstack/react-router'
import BlogPost from '@/components/apps/blog/BlogPost';

export const Route = createFileRoute('/_layout/apps/blog/post')({
  component: RouteComponent,
})




function RouteComponent() {
 return (
    <>
      
      <BlogPost />
    </>
  );
}
