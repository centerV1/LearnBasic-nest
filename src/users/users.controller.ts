import {
  Body,
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Query,
  Delete,
  NotFoundException,
  UseInterceptors,
  ClassSerializerInterceptor,
  Session,
  UseGuards
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { SerializerInterceptor } from '../interceptors/serialize.interceptor';
import { UserDto } from './dto/user.dto';
import { Serialize } from '../interceptors/serialize.interceptor';
import { AuthService } from './auth.service';
import { User } from './user.entity';
import { CurrentUser } from './decorators/current-user.decorator';
import { AuthGuard } from '../guards/auth.guard';
// import { CurrentUserInterceptor } from './interceptor/current-user-interseptors';


@Controller('auth')
@Serialize(UserDto)
// @UseInterceptors(CurrentUserInterceptor)
export class UsersController {
  constructor(
    private userSevice: UsersService,
    private authService: AuthService,
  ) {}

//Ex session cookie

  // @Get('/color/:color')
  // setColor(@Param('color')color:string,@Session() session:any){
  //   session.color = color;
  // }

  //   @Get('/color')
  // getColor(@Session() session:any){
  //   return session.color
  // }

  // @Get('/whoami')
  // whoAmI(@Session() session:any){
  //   return this.userSevice.findOne(session.userId)
  // }

  @Get('/whoami')
  @UseGuards(AuthGuard)
  whoAmI(@CurrentUser() user: User){
    return user;
  }
  @Post('/signup')
  async createUser(@Body() body: CreateUserDto , @Session() session:any) {
    // this.userSevice.create(body.email, body.password);
    const user = await this.authService.signup(body.email, body.password);
    session.userId = user.id;
  }

  @Post('/signin')
  async signin(@Body() body: CreateUserDto , @Session() session:any) {
    const user = await this.authService.signin(body.email, body.password)
    session.userId = user.id;
    return user;
  }

  @Post('signout')
  signOut(@Session() session:any){
    session.userId = null;
  }

  // @UseInterceptors(new SerializerInterceptor(UserDto))
  @Get('/:id')
  async findUser(@Param('id') id: string) {
    const user = await this.userSevice.findOne(parseInt(id));
    if (!user) {
      throw new NotFoundException('User Not Found');
    }
    return user;
  }

  @Get()
  findAllUsers(@Query('email') email: string) {
    return this.userSevice.find(email);
  }

  @Delete('/:id')
  removeUser(@Param('id') id: string) {
    return this.userSevice.remove(parseInt(id));
  }

  @Patch('/:id')
  updateUser(@Param('id') id: string, @Body() body: UpdateUserDto) {
    return this.userSevice.update(parseInt(id), body);
  }
}
