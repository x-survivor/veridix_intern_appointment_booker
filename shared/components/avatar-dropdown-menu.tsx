/**
 * A profile menu opened from a round avatar button, with the user's name and email above the actions.
 */
import {
    CircleHelpIcon,
    LogOutIcon,
    Moon,
    SettingsIcon,
    Sun,
    UserIcon,
} from "lucide-react";
import {
    Avatar,
    AvatarFallback,
    AvatarImage,
} from "@/shared/components/ui/avatar";
import { Button } from "@//shared/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import { cn } from "../lib/utils";
import { logout } from "../lib/logout";
import { useRouter } from "next/navigation";

const ProfileDropdownWithAvatar = (data: { email: string, name: string }) => {
    const nameInitials = data.name.charAt(0);
    const router = useRouter();

    const handleLogout = async () => {
            await logout();
            router.replace("/login");
            router.refresh();
        };
    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                render={
                    <Button
                        aria-label="Open account menu"
                        size="icon"
                        variant="ghost"
                    />
                }
            >
                <Avatar>
                    {/* <AvatarImage alt="avatar" src='https://avataaars.io/?avatarStyle=Circle&topType=LongHairStraight&accessoriesType=Blank&hairColor=BrownDark&facialHairType=Blank&clotheType=BlazerShirt&eyeType=Default&eyebrowType=Default&mouthType=Default&skinColor=Light' /> */}
                    <AvatarFallback>{nameInitials}</AvatarFallback>
                </Avatar>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 rounded-md p-0">
                <DropdownMenuGroup>
                    <DropdownMenuLabel className="font-normal">
                        <div className="flex flex-col gap-1">
                            <p className="font-medium text-foreground text-sm leading-none uppercase">
                                {data.name}
                            </p>
                            <p className="text-muted-foreground text-[10px] leading-none">
                                {data.email}
                            </p>
                        </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" className={"py-3"} onClick={handleLogout}>
                    <LogOutIcon aria-hidden="true" />
                    Log out
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
};

export { ProfileDropdownWithAvatar }