#!/bin/sh
set -eu

action=$(zenity --list --title='Session' --text='Choose an action' --column='Action' Lock Suspend 'Log out' Restart 'Shut down' 2>/dev/null) || exit 0
case "$action" in
    Lock) loginctl lock-session ;;
    Suspend) systemctl suspend ;;
    'Log out') gnome-session-quit --logout ;;
    Restart) gnome-session-quit --reboot ;;
    'Shut down') gnome-session-quit --power-off ;;
esac
