import { Test } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { UsersService } from './users.service';
import { resolve } from 'node:path';
import { User } from './user.entity';
import { BadRequestException,NotFoundException } from '@nestjs/common';


describe('AuthService', () => {
  let service: AuthService;
  let fakeUserService: Partial<UsersService>;

  beforeEach(async () => {
    //Create fake copy of the users service
    const users: User[] = [];
    fakeUserService = {
      find: (email:string) => {
        const filteredUser = users.filter(user => user.email === email)
        return Promise.resolve(filteredUser)
      },
      create: (email: string, password: string) =>{
        const user = {id: Math.floor(Math.random() * 999) ,email,password} as User
        users.push(user);
        return Promise.resolve(user)
    }
  }
    const module = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: UsersService,
          useValue: fakeUserService,
        },
      ],
    }).compile();

    service = module.get(AuthService);
  });

  it('can cerate an instance of auth sevice ', async () => {
    expect(service).toBeDefined();
  });

  it('create a new user with a salted and hashed password', async () => {
    const user = await service.signup('asd@gmail.com','awd');

    expect(user.password).not.toEqual('awd');
    const [salt,hash] = user.password.split('.');
    expect(salt).toBeDefined();
    expect(hash).toBeDefined();
  });

 it('throws an error if user signs up with email that is in use', async () => {
    await service.signup('asdf@asdf.com', 'asdf');
    await expect(service.signup('asdf@asdf.com', 'asdf')).rejects.toThrow(
      BadRequestException,
    );
  });
 
  // it('throws an error if user signs up with email that is in use', async () => {
  //   fakeUserService.find = () =>
  //     Promise.resolve([{ id: 1, email: 'a', password: '1' } as User]);
  //   await expect(service.signup('asdf@asdf.com', 'asdf')).rejects.toThrow(
  //     BadRequestException,
  //   );
  // });
  
   it('throws if signin is called with an unused email', async () => {
    await expect(
      service.signin('asdflkj@asdlfkj.com', 'passdflkj'),
    ).rejects.toThrow(NotFoundException);
  });
 
//  it('throws if signin is called with an unused email', async () => {
//     await expect(
//       service.signin('asdflkj@asdlfkj.com', 'passdflkj'),
//     ).rejects.toThrow(NotFoundException);
//   });
 
  it('throws if an invalid password is provided', async () => {
    await service.signup('laskdjf@alskdfj.com', 'password');
    await expect(
      service.signin('laskdjf@alskdfj.com', 'laksdlfkj'),
    ).rejects.toThrow(BadRequestException);
  });

  // it('throws if an invalid password is provided', async () => {
  //   fakeUserService.find = () =>
  //     Promise.resolve([
  //       { email: 'ads@g.com', password: 'mypassword' } as User,
  //     ]);
  //   await expect(
  //     service.signin('laskdjf@alskdfj.com', 'c9dfe2277037cfae.51ef08d1664a23afac425920cf1d50fb93b0fbecb78e2b64a8834f8f726d5539'),
  //   ).rejects.toThrow(BadRequestException);
  // });

 


});
