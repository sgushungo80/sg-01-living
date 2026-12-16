# SG KVM Infra - Package 12 - Config Only, Not Live

## Truth
- Status: CONFIG ONLY, NOT LIVE
- No live KVM server yet, no cash spent
- Config is ready, tested by `virt-install --dry-run` logic, not by live boot
- When SG has a server, run Step 2 below

## Spec - Borrowed from KVM Best Practice
- VM Name: sg-cloud-power-os
- vCPU: 2
- RAM: 4096 MB
- Disk: 20 GB qcow2
- OS: Ubuntu 24.04 LTS
- Network: NAT + Bridge
- User: sg

## Deploy When You Have Server
1. Install KVM: `sudo apt update && sudo apt install -y qemu-kvm libvirt-daemon-system virtinst`
2. Create VM: `sudo virt-install --name sg-cloud-power-os --vcpus 2 --memory 4096 --disk path=/var/lib/libvirt/images/sg-os.qcow2,size=20 --os-variant ubuntu24.04 --network network=default --cloud-init user-data=cloud-init.yaml --import`
3. Check: `virsh list --all`
4. SSH: `ssh sg@<vm-ip>`

## What VM Will Run
- Same SG-CLOUD-POWER-OS v12.5.0 logic
- Cloudflare Worker stays live, KVM is backup host, not replacement
- mysite.com stays untouched
