import { IS_LENGTH, IsEmail, IsIn, IsNotEmpty, IsString, MinLength } from "class-validator"
import { Role } from "../../generated/prisma/index.js"

export class CreateUserDto {
    @IsString()
    name!: string

    @IsNotEmpty()
    @IsString()
    @IsEmail()
    email!: string

    @IsNotEmpty()
    @MinLength(6)
    password!: string

    @IsNotEmpty()
    @IsString()
    @IsIn([`ADMIN`, `USER`])
    role!: Role
}
