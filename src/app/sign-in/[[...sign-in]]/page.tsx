import { SignIn } from '@clerk/nextjs'


const page = () => {
  return (
    <div className='p-10 flex items-center justify-center'>
      <SignIn />
    </div>

  )
}

export default page
