import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { BcryptService } from '../auth/bcrypt/bcrypt.service.js';
import { Role } from '../generated/prisma/client.js';

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly bcrypt: BcryptService,
  ) { }

  async create(createUserDto: CreateUserDto) {
    /**grab data from dto */
    const { email, password, name, role } = createUserDto;

    /**check for duplicated email */
    const duplicatedEmail = await this.prisma.users.findFirst({ where: { email } });
    if (duplicatedEmail) {
      throw new ConflictException(`email has registered`);
    }

    /** hash password using bcrypt*/
    const hashedPassword = await this.bcrypt.hash(password);

    /** insert to table user prisma */
    const newUser = await this.prisma.users.create({
      data: {
        email,
        password: hashedPassword,
        name,
        role,
      },
      omit: { password: true },
    });

    /**return message */
    return {
      message: `new user has been created successfully`,
      data: newUser,
    };
  }

  async findAll() {
    const users = await this.prisma.users.findMany({
      omit: { password: true },
    });
    return {
      message: `Users has been retrieved`,
      data: users,
    };
  }

  async findOne(id: number) {
    const user = await this.prisma.users.findFirst({
      where: { id },
      omit: { password: true },
    });
    if (!user) {
      throw new NotFoundException(`User not found`);
    }
    return {
      message: `User with id ${id} has found`,
      data: user,
    };
  }

  async update(id: number, UpdateUserDto: UpdateUserDto) {
    // make sure that user with selected id has exits
    const user = await this.prisma.users
      .findFirst({ where: { id } })
    // handle if user not found
    if (!user) {
      throw new NotFoundException(`User doesn't exists`)
    }
    // grab data from DTO 
    const { name, email, password, role } = UpdateUserDto
    // hash password if changed
    const hashedPassword = password ?
      await this.bcrypt.hash(password) : undefined
    //  update data user using prisma 
    const updateUser = await this.prisma.users
      .update({
        where: { id },
        data: { name, email, password : hashedPassword, role }
      })
    // return message 
    return {
      message: `User with id${id} has updated`,
      data: updateUser
    }
  }

  async remove(id: number) {
    const user = await this.prisma.users
      .findFirst({ where: { id } })
    if (!user) {
      throw new NotFoundException(`User doesn't exists`)
    }
    const deleteUser = await this.prisma.users
      .delete({ where: { id } })
    return {
      message: `User with id ${id} has been deleted successfully`,
      data: deleteUser,
    }
  }
}
