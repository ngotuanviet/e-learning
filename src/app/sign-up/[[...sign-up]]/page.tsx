import { SignUp } from '@clerk/nextjs'


const page = () => {
  return (
    <div className='p-10 flex items-center justify-center'>
      <SignUp />
    </div>

  )
}

export default page
