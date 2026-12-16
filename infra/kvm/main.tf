# SG-CLOUD-POWER-OS - Terraform - Config Only, Not Applied
# Provider: libvirt - Borrowed pattern, not executed, no server yet
terraform {
  required_providers {
    libvirt = {
      source = "dmacvicar/libvirt"
      version = "0.7.1"
    }
  }
}

resource "libvirt_volume" "sg_os" {
  name   = "sg-os.qcow2"
  pool   = "default"
  source = "https://cloud-images.ubuntu.com/releases/24.04/release/ubuntu-24.04-server-cloudimg-amd64.img"
  format = "qcow2"
}

resource "libvirt_domain" "sg_cloud_power_os" {
  name   = "sg-cloud-power-os"
  memory = "4096"
  vcpu   = 2
  cloudinit = libvirt_cloudinit_disk.sg_init.id

  disk {
    volume_id = libvirt_volume.sg_os.id
  }

  network_interface {
    network_name = "default"
  }
}
