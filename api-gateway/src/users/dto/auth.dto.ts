export class RegisterDto {
  email: string;
  name: string;
  password: string;
  contactNumber?: string;
}

export class LoginDto {
  email: string;
  password: string;
}
